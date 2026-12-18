import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { AxiosError } from 'axios';
import { portalUpdateAlphaProgram } from '../../services/api';
import { AlphaProgram } from '../../types';
import { toEmbedUrl } from '../../utils/video';
import {
  ErrorMsg,
  Field,
  FormActions,
  FormBody,
  StackedFormCard as FormCard,
  FormHeader,
  Input,
  Label,
  SubmitBtn,
} from '../PortalAnnonser/PortalAnnonser.styles';
import { VideoWrap } from '../AlphaPage/AlphaPage.styles';

const hintStyle: React.CSSProperties = {
  fontSize: '0.8rem',
  color: '#7a7a7a',
  margin: '0.35rem 0 0',
};

const successStyle: React.CSSProperties = {
  padding: '0.6rem 0.9rem',
  background: 'rgba(60,140,60,0.08)',
  border: '1px solid rgba(60,140,60,0.2)',
  borderRadius: 8,
  color: '#2a7a2a',
  fontSize: '0.85rem',
};

// Edits the "Se filmen" section of the public Alpha page.
const AlphaVideoForm: React.FC<{ program?: AlphaProgram }> = ({ program }) => {
  const qc = useQueryClient();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (program) {
      setUrl(program.video_url ?? '');
      setTitle(program.video_title ?? '');
    }
  }, [program]);

  const embedUrl = toEmbedUrl(url);
  const invalidUrl = !!url.trim() && !embedUrl;

  const saveMut = useMutation(
    (payload: Partial<AlphaProgram>) => portalUpdateAlphaProgram(payload),
    {
      onSuccess: () => {
        qc.invalidateQueries('portal-alpha-program');
        qc.invalidateQueries('alpha-program');
        setError('');
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      },
      onError: (err: AxiosError<{ video_url?: string[] }>) =>
        setError(
          err.response?.data?.video_url?.[0] ?? 'Kunde inte spara. Försök igen.'
        ),
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalidUrl) return;
    setError('');
    saveMut.mutate({ video_url: url.trim(), video_title: title.trim() });
  };

  return (
    <FormCard>
      <FormHeader>
        <span>Video</span>
      </FormHeader>
      <FormBody onSubmit={handleSubmit}>
        {error && <ErrorMsg>{error}</ErrorMsg>}
        {saved && <div style={successStyle}>Sparat!</div>}

        <Field>
          <Label htmlFor='alpha-video-url'>Länk till video</Label>
          <Input
            id='alpha-video-url'
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder='https://www.youtube.com/watch?v=…'
          />
          {invalidUrl ? (
            <p style={{ ...hintStyle, color: '#b43c3c' }}>
              Länken känns inte igen. Klistra in en länk från YouTube eller
              Vimeo.
            </p>
          ) : (
            <p style={hintStyle}>
              Klistra in länken från YouTube eller Vimeo. Lämna tomt för att
              dölja videon på hemsidan.
            </p>
          )}
        </Field>

        <Field>
          <Label htmlFor='alpha-video-title'>Rubrik</Label>
          <Input
            id='alpha-video-title'
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder='Vad är Alpha?'
          />
        </Field>

        {embedUrl && (
          <VideoWrap
            style={{ width: '100%', maxWidth: '100%', borderRadius: 12 }}
          >
            <iframe
              src={embedUrl}
              title='Förhandsvisning av video'
              allow='accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
              allowFullScreen
            />
          </VideoWrap>
        )}

        <FormActions>
          <SubmitBtn type='submit' disabled={saveMut.isLoading || invalidUrl}>
            {saveMut.isLoading ? 'Sparar…' : 'Spara video'}
          </SubmitBtn>
        </FormActions>
      </FormBody>
    </FormCard>
  );
};

export default AlphaVideoForm;
