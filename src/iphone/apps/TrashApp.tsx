import React, { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioButton,
  StudioStatStrip,
  StudioIconButton,
  StudioEmpty
} from '../components/studio';

interface TrashItem {
  id: string;
  name: string;
  reason: string;
  date: string;
}

const INITIAL_TRASH: TrashItem[] = [
  {
    id: 't1',
    name: 'CUDA out-of-memory runs',
    reason: 'Removed with gradient accumulation and FlashAttention-2',
    date: '3 days ago'
  },
  {
    id: 't2',
    name: 'A model at 99.9% train accuracy',
    reason: 'Dropped in favour of cross-validated generalisation',
    date: '1 week ago'
  },
  {
    id: 't3',
    name: 'Hardcoded regex parsers',
    reason: 'Replaced by FastMCP and structured tool calling',
    date: '2 weeks ago'
  },
  {
    id: 't4',
    name: 'Manual vector distance loops',
    reason: 'Replaced by FAISS IndexFlatIP with SIMD',
    date: '1 month ago'
  }
];

export const TrashApp: React.FC = () => {
  const [items, setItems] = useState<TrashItem[]>(INITIAL_TRASH);
  const [emptied, setEmptied] = useState(false);

  const empty = () => {
    setItems([]);
    setEmptied(true);
    window.setTimeout(() => setEmptied(false), 2600);
  };

  return (
    <StudioScreen>
      <StudioTopBar
        actions={
          items.length > 0 ? (
            <StudioIconButton label="Empty the trash" onClick={empty}>
              <Trash2 size={16} strokeWidth={1.8} />
            </StudioIconButton>
          ) : undefined
        }
      />

      <StudioHeadline title="Recently deleted" caption="Approaches that were tried and then thrown away." />

      <StudioStatStrip
        stats={[
          { value: String(items.length), label: 'Deleted' },
          { value: '4', label: 'Recoverable' },
          { value: '30d', label: 'Retention' }
        ]}
      />

      {items.length === 0 ? (
        <StudioEmpty
          title={emptied ? 'Trash emptied' : 'Nothing here'}
          caption={emptied ? 'The discarded approaches are gone.' : 'Everything has been restored.'}
        />
      ) : (
        <StudioCard padded={false}>
          {items.map((item) => (
            <div key={item.id} className="st-row" style={{ alignItems: 'flex-start' }}>
              <span className="st-row__body">
                <span className="st-row__title">{item.name}</span>
                <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                  {item.reason}
                </span>
              </span>
              <span className="st-row__caption" style={{ flex: '0 0 auto' }}>{item.date}</span>
            </div>
          ))}
        </StudioCard>
      )}

      <StudioButton
        full
        icon={<RotateCcw size={16} strokeWidth={1.9} />}
        onClick={() => setItems(INITIAL_TRASH)}
      >
        Restore the deleted items
      </StudioButton>
    </StudioScreen>
  );
};
