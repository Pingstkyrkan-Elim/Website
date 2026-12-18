import {
  fitWithin,
  needsConversion,
  prepareImageForUpload,
  UNSUPPORTED_IMAGE_MESSAGE,
  uploadErrorMessage,
} from './image';

const file = (type: string, bytes = 1000, name = 'bild') =>
  new File([new Uint8Array(bytes)], name, { type });

test('formats the server cannot read are converted', () => {
  expect(needsConversion(file('image/heic'))).toBe(true);
  expect(needsConversion(file('image/avif'))).toBe(true);
  expect(needsConversion(file(''))).toBe(true);
  expect(needsConversion(file('image/jpeg'))).toBe(false);
  expect(needsConversion(file('image/png'))).toBe(false);
  expect(needsConversion(file('image/webp'))).toBe(false);
});

test('large photos are converted even when the format is fine', () => {
  expect(needsConversion(file('image/jpeg', 5 * 1024 * 1024))).toBe(true);
});

test('fitWithin keeps the aspect ratio and never upscales', () => {
  expect(fitWithin(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 });
  expect(fitWithin(3000, 4000, 2000)).toEqual({ width: 1500, height: 2000 });
  expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 });
});

test('small supported photos are sent untouched', async () => {
  const f = file('image/jpeg');
  expect(await prepareImageForUpload(f)).toBe(f);
});

test('photo errors from the server become a Swedish message', () => {
  expect(
    uploadErrorMessage({
      response: { status: 400, data: { photo: ['Upload a valid image.'] } },
    })
  ).toBe(UNSUPPORTED_IMAGE_MESSAGE);
  expect(uploadErrorMessage({ response: { status: 413 } })).toMatch(/för stor/);
  expect(
    uploadErrorMessage({
      response: { status: 400, data: { event_name: ['Detta fält krävs.'] } },
    })
  ).toBe('Detta fält krävs.');
  expect(uploadErrorMessage(new Error('network'))).toMatch(/Något gick fel/);
});
