import { Playbook } from 'react-native-playbook';

import * as Components from './components';
import { componentMeta } from './components/playbook.generated';

export default function App() {
  return <Playbook components={Components} meta={componentMeta} />;
}
