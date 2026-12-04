import { useCallback } from 'react';
import { useToast } from '@/components/ui/toast-context';
import { compareAddMessage, compareStore, useCompareItems, type CompareItem } from '@/lib/compareStore';

/** Карт дээрх «Харьцуулах» checkbox. */
export function useCompare() {
  const items = useCompareItems();
  const toast = useToast();

  const toggle = useCallback(
    (item: CompareItem, checked: boolean) => {
      if (!checked) {
        compareStore.remove(item.id);
        return;
      }
      const res = compareStore.add(item);
      if (res === 'full' || res === 'type_mismatch') toast.error(compareAddMessage[res]);
    },
    [toast],
  );

  return { items, toggle, has: (id: number) => items.some((i) => i.id === id) };
}
