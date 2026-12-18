#!/usr/bin/env node
import { existsSync, watch as fsWatch } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const USAGE = `Usage: playbook generate --entry <file> [--out <file>] [--tsconfig <file>] [--check] [--watch]

  --entry      module whose capitalised exports are the components (required)
  --out        output file (default: playbook.generated.ts next to the entry)
  --tsconfig   tsconfig to use (default: nearest one above the entry)
  --check      exit 1 if the output file is stale
  --watch      regenerate when files next to the entry change
  --help       show this help`;

const fail = (message) => {
  console.error(`playbook: ${message}`);
  process.exit(1);
};

const parseArgs = (argv) => {
  const opts = {};
  const flags = new Set(['check', 'watch', 'help']);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      (opts._ ??= []).push(arg);
      continue;
    }
    const key = arg.slice(2);
    if (flags.has(key)) opts[key] = true;
    else if (['entry', 'out', 'tsconfig'].includes(key)) {
      opts[key] = argv[++i];
      if (!opts[key]) fail(`--${key} needs a value`);
    } else fail(`unknown option ${arg}\n\n${USAGE}`);
  }
  return opts;
};

const loadTypescript = (fromDir) => {
  // PLAYBOOK_TS_PATH: a node_modules dir to fall back to (used by the self-check).
  const fallback = process.env.PLAYBOOK_TS_PATH;
  const paths = [fromDir, ...(fallback ? [dirname(fallback)] : [])];
  try {
    return createRequire(join(fromDir, 'noop.js'))(
      createRequire(join(fromDir, 'noop.js')).resolve('typescript', { paths })
    );
  } catch {
    fail(`could not find "typescript" from ${fromDir}. Install it in your project: npm i -D typescript`);
  }
};

const generate = (ts, { entry, tsconfig }) => {
  let options = {
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2020,
    skipLibCheck: true,
    noEmit: true,
  };
  if (tsconfig) {
    const config = ts.getParsedCommandLineOfConfigFile(
      tsconfig,
      {},
      { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
    );
    if (config) options = config.options;
  }
  const program = ts.createProgram([entry], options);
  const checker = program.getTypeChecker();
  const entryFile = program.getSourceFile(entry);
  if (!entryFile) fail(`cannot read entry ${entry}`);
  const entrySymbol = checker.getSymbolAtLocation(entryFile);
  if (!entrySymbol) fail(`entry ${entry} has no exports`);
  const exportsByName = new Map(checker.getExportsOfModule(entrySymbol).map((s) => [s.name, s]));
  const resolveAlias = (symbol) =>
    symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;

  const isInherited = (declaration) => declaration.getSourceFile().fileName.includes('node_modules');

  const textSlots = new Set(['children', 'title', 'label', 'description']);
  const isCallable = (type) => type.getCallSignatures().length > 0;

  const controlFor = (name, type, node) => {
    const bare = checker.getNonNullableType(type);
    const parts = bare.isUnion() ? bare.types : [bare];
    const typeText = checker.typeToString(type, node);
    // ReactNode slots are edited as text; only the named slots (not children) accept plain strings as-is.
    if (typeText.includes('ReactNode'))
      return textSlots.has(name) && name !== 'children'
        ? { control: 'text' }
        : { control: 'text', node: true };
    if (parts.every((part) => part.flags & ts.TypeFlags.BooleanLike)) return { control: 'toggle' };
    if (parts.every(isCallable)) return { control: 'action' };
    if (
      typeText.includes('ColorValue') ||
      (/color/i.test(name) && parts.every((part) => part.flags & ts.TypeFlags.StringLike))
    )
      return { control: 'color' };
    if (parts.length > 1 && parts.every((part) => part.isStringLiteral()))
      return { control: 'select', options: parts.map((part) => part.value) };
    if (bare.flags & ts.TypeFlags.String) return { control: 'text' };
    if (parts.every((part) => part.flags & ts.TypeFlags.NumberLike)) return { control: 'number' };
    // Objects, arrays, styles, tuples, mixed unions, anything else.
    return { control: 'json' };
  };

  /** Collects literal destructuring defaults from the component's props parameter. */
  const readDefaults = (declaration) => {
    const defaults = {};
    const visit = (node) => {
      if (ts.isParameter(node) && ts.isObjectBindingPattern(node.name)) {
        for (const element of node.name.elements) {
          const init = element.initializer;
          if (!init) continue;
          const key = (element.propertyName ?? element.name).getText();
          if (
            ts.isStringLiteral(init) ||
            ts.isNumericLiteral(init) ||
            init.kind === ts.SyntaxKind.TrueKeyword ||
            init.kind === ts.SyntaxKind.FalseKeyword
          )
            defaults[key] = JSON.parse(init.getText().replace(/^'(.*)'$/, '"$1"'));
        }
        return;
      }
      ts.forEachChild(node, visit);
    };
    if (declaration) visit(declaration);
    return defaults;
  };

  const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
  const tagText = (symbol, tagName) =>
    symbol
      .getJsDocTags(checker)
      .find((tag) => tag.name === tagName)
      ?.text?.map((part) => part.text)
      .join('')
      .trim();
  const shortType = (type, node) => {
    const text = checker
      .typeToString(
        type,
        node,
        ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
      )
      .replace(/import\("[^"]*"\)\./g, '');
    return text.length > 80 ? `${text.slice(0, 79)}…` : text;
  };

  const components = [];
  for (const [name, exportedSymbol] of exportsByName) {
    if (!/^[A-Z]/.test(name)) continue;
    const symbol = resolveAlias(exportedSymbol);
    if (!(symbol.flags & ts.SymbolFlags.Value)) continue;
    // Props come from the component's own call signature (covers forwardRef/memo and generics);
    // the exported XxxProps type is only a fallback.
    const propsSymbol = exportsByName.get(`${name}Props`);
    const location = symbol.valueDeclaration ?? symbol.declarations?.[0];
    const parameter = location
      ? checker.getTypeOfSymbolAtLocation(symbol, location).getCallSignatures()[0]?.parameters[0]
      : undefined;
    const propsType = parameter
      ? checker.getTypeOfSymbolAtLocation(parameter, location)
      : propsSymbol && checker.getDeclaredTypeOfSymbol(resolveAlias(propsSymbol));
    if (!propsType) continue;
    const group = tagText(symbol, 'group') || 'Other';
    const defaults = readDefaults(symbol.valueDeclaration);
    const source = symbol.valueDeclaration?.getSourceFile().text ?? '';
    const props = [];
    for (const property of checker.getPropertiesOfType(propsType)) {
      const declaration = property.declarations?.[0];
      if (!declaration || property.name === 'ref' || property.name === 'key') continue;
      const type = checker.getTypeOfSymbolAtLocation(property, declaration);
      const control = controlFor(property.name, type, declaration);
      // Components that branch on `typeof slot === 'string'` take plain text as-is.
      if (control.node && source.includes(`typeof ${property.name} ===`)) delete control.node;
      const doc = docOf(property);
      const tag = tagText(property, 'default');
      const description = [doc, tag ? `Default: ${tag}` : ''].filter(Boolean).join(' ');
      props.push({
        name: property.name,
        ...control,
        ...(description ? { description } : { type: shortType(type, declaration) }),
        // Text slots stay top-level even when inherited (RN's Text `children`).
        ...(isInherited(declaration) &&
        !(control.control === 'text' && textSlots.has(property.name))
          ? { inherited: true }
          : {}),
        required: !(property.flags & ts.SymbolFlags.Optional),
        ...(property.name in defaults ? { default: defaults[property.name] } : {}),
      });
    }
    // ScrollView, FlatList, SectionList and LegendList props all carry contentContainerStyle.
    const scrollable = props.some((prop) => prop.name === 'contentContainerStyle');
    components.push({ name, group, description: docOf(symbol), scrollable, props });
  }
  components.sort((a, b) => a.name.localeCompare(b.name));

  // Inherited props repeat across components: emit each distinct prop once in a shared
  // table; components list table indexes. Required or defaulted ones stay inline.
  const table = [];
  const tableIndex = new Map();
  const variantKey = (prop) => {
    const { required, default: _default, inherited, ...rest } = prop;
    const text = JSON.stringify(rest);
    if (!tableIndex.has(text)) tableIndex.set(text, table.push(rest) - 1);
    return tableIndex.get(text);
  };
  const shaped = components.map((component) => {
    const own = [];
    const inheritedNames = [];
    for (const prop of component.props) {
      if (prop.inherited && !prop.required && prop.default === undefined)
        inheritedNames.push(variantKey(prop));
      else own.push(prop);
    }
    return { ...component, props: own, inheritedNames };
  });

  return `/* eslint-disable */
/* Generated by react-native-playbook. Do not edit. */
import { resolveMeta } from 'react-native-playbook';
import type { InheritedMeta, RawComponentMeta } from 'react-native-playbook';

const inheritedMeta: InheritedMeta = [
${table.map((prop) => `  ${JSON.stringify(prop)}`).join(',\n')}
];

const rawMeta: RawComponentMeta[] = [
${shaped
  .map(
    (component) =>
      `  { "name": ${JSON.stringify(component.name)}, "group": ${JSON.stringify(component.group)},${component.description ? ` "description": ${JSON.stringify(component.description)},` : ''}${component.scrollable ? ' "scrollable": true,' : ''} "inherited": ${JSON.stringify(component.inheritedNames)}, "props": [\n${component.props
        .map((prop) => `    ${JSON.stringify(prop)}`)
        .join(',\n')}\n  ] }`
  )
  .join(',\n')}
];

export const componentMeta = resolveMeta(rawMeta, inheritedMeta);
`;
};

const leakPattern = (home) =>
  new RegExp(
    `node_modules|import\\(|${home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|(?:^|[\\s"'\`(])/(?:Users|home|var|private|tmp|opt)/`
  );

const main = async () => {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    console.log(USAGE);
    return;
  }
  if (command !== 'generate') fail(`unknown command "${command}"\n\n${USAGE}`);
  const opts = parseArgs(rest);
  if (opts.help) return console.log(USAGE);
  if (!opts.entry) fail(`--entry is required\n\n${USAGE}`);

  const cwd = process.cwd();
  const entry = resolve(cwd, opts.entry);
  if (!existsSync(entry)) fail(`entry not found: ${entry}`);
  const output = resolve(cwd, opts.out ?? join(dirname(entry), 'playbook.generated.ts'));
  const ts = loadTypescript(dirname(entry));
  const tsconfig = opts.tsconfig
    ? resolve(cwd, opts.tsconfig)
    : ts.findConfigFile(dirname(entry), ts.sys.fileExists);

  const write = async () => {
    const source = generate(ts, { entry, tsconfig });
    const leak = source.match(leakPattern(homedir()));
    if (leak) throw new Error(`generated output leaks "${leak[0].trim()}"`);
    let current = null;
    try {
      current = await readFile(output, 'utf8');
    } catch {}
    if (current === source) return false;
    if (opts.check) throw new Error(`${output} is stale; run: playbook generate --entry ${opts.entry}`);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, source);
    return true;
  };

  try {
    if (await write()) console.log(`playbook: wrote ${output}`);
  } catch (error) {
    fail(error.message);
  }

  if (opts.watch && !opts.check) {
    let timer;
    console.log(`playbook: watching ${dirname(entry)}`);
    fsWatch(dirname(entry), { recursive: true }, (_event, file) => {
      // Skip our own output so writing it cannot retrigger a run.
      if (!file || resolve(dirname(entry), file) === output || !/\.[cm]?[jt]sx?$/.test(file)) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          if (await write()) console.log(`playbook: regenerated ${output}`);
        } catch (error) {
          console.error('playbook: generation failed', error.message);
        }
      }, 150);
    });
  }
};

await main();
