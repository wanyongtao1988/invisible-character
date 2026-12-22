import type {ReactNode} from 'react';
import type {NativeRouteProps} from './registry';
import {Section,inline} from '../Layout';

export function PolicyTable({content,children}:{content:NativeRouteProps['content'];children:ReactNode}) {
  return <Section>
    <div className="ss-scroll">
      <table className="policy" aria-label={content.h1}>
        <tbody>{content.sections.map(s=><tr key={s.id} id={s.id}>
          <th scope="row"><h2>{s.title}</h2></th>
          <td>{inline(s.body)}{s.items?.map(item=><p key={item.title}><strong>{item.title}: </strong>{inline(item.body)}</p>)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {children}
  </Section>;
}
