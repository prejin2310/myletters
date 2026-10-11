import { notFound } from 'next/navigation';
import EditorFixture from './EditorFixture';
export default function EditorTestPage() {
  if (process.env.NODE_ENV === 'production' || process.env.EDITOR_V4_TEST !== '1') notFound();
  return <EditorFixture />;
}
