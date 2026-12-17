import { toEmbedUrl } from './video';

const YT = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0';

describe('toEmbedUrl', () => {
  test.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com/watch?v=dQw4w9WgXcQ&t=42s',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    '  https://youtu.be/dQw4w9WgXcQ  ',
  ])('converts YouTube link %s', link => {
    expect(toEmbedUrl(link)).toBe(YT);
  });

  test.each([
    'https://vimeo.com/76979871',
    'https://player.vimeo.com/video/76979871',
  ])('converts Vimeo link %s', link => {
    expect(toEmbedUrl(link)).toBe('https://player.vimeo.com/video/76979871');
  });

  test.each([
    '',
    '   ',
    null,
    undefined,
    'not a url',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/@AlphaCourse',
    'https://vimeo.com/channels/staffpicks',
  ])('rejects %p', link => {
    expect(toEmbedUrl(link)).toBe('');
  });
});
