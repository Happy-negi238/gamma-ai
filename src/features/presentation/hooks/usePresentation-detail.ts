import { useEffect, useState } from 'react';
import type {
  SlideLayout,
  SlideStyle,
  SlideTone,
} from '../constant/presentation-option';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { presentationQueryKeys } from './query-keys';
import { getPresentationWithSlide } from '../actions/presentation-query';
import { toast } from 'sonner';
import {
  deletePresentation,
  regeneratePresentation,
  updatePresentation,
} from '../actions/presentation-mutation';
import {
  presentationLayoutSchema,
  presentationStyleSchema,
  presentationToneSchema,
} from '../types/schema';

type SettingForm = {
  title: string;
  prompt: string;
  slideCount: number;
  style: SlideStyle;
  tone: SlideTone;
  layout: SlideLayout;
};

export function usePresentationDetail(
  presentationId: string,
  opts?: {
    onDeleted?: () => void;
  },
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: presentationQueryKeys.detail(presentationId),
    queryFn: () => getPresentationWithSlide({ data: { id: presentationId } }),
    refetchInterval: (q) =>
      q.state.data?.status === 'GENERATING' ? 3000 : false,
  });

  const [form, setForm] = useState<SettingForm>({
    title: '',
    prompt: '',
    slideCount: 8,
    style: 'minimal',
    tone: 'formal',
    layout: 'balanced',
  });

  useEffect(() => {
    if (!query.data) return;
    const style = presentationStyleSchema.safeParse(query.data.style);
    const tone = presentationToneSchema.safeParse(query.data.tone);
    const layout = presentationLayoutSchema.safeParse(query.data.layout);

    setForm({
      title: query.data.title,
      prompt: query.data.prompt,
      slideCount: query.data.slideCount,
      style: style.success ? style.data : 'minimal',
      tone: tone.success ? tone.data : 'formal',
      layout: layout.success ? layout.data : 'balanced',
    });
  }, [query.data]);

  const updateMut = useMutation({
    mutationFn: () =>
      updatePresentation({
        data: {
          id: presentationId,
          title: form.title,
          prompt: form.prompt,
          slideCount: form.slideCount,
          style: form.style,
          tone: form.tone,
          layout: form.layout,
        },
      }),
    onSuccess: () => {
      toast.success('Presentation saved');
      queryClient.invalidateQueries({ queryKey: presentationQueryKeys.list() });
      queryClient.invalidateQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      });
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not save');
    },
  });

  const regenerateMut = useMutation({
    mutationFn: () => regeneratePresentation({ data: { id: presentationId } }),
    onSuccess: () => {
      toast.success('Regenerating slides…');
      queryClient.invalidateQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      });
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not regenerate');
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => deletePresentation({ data: { id: presentationId } }),
    onSuccess: () => {
      toast.success('Presentation deleted');
      queryClient.invalidateQueries({ queryKey: presentationQueryKeys.list() });
      queryClient.removeQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      });
      opts?.onDeleted?.();
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not delete');
    },
  });

  const slides = query.data?.slides ?? [];
  const isGenerating = query.data?.status === 'GENERATING';

  return {
    query,
    slides,
    isGenerating,
    form,
    setForm,
    updateMut,
    regenerateMut,
    deleteMut,
  };
}
