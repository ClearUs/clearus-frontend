import type { Institution, User } from '@/types';
import type { ClearanceItem } from '@/data/studentClearances';

export const SESSION = '2025/2026';

/** The square code printed on the certificate, on a 15 by 15 grid. */
export const QR_MODULES =
  'M0 8h1v1h-1zM1 6h1v1h-1zM2 8h1v1h-1zM3 6h1v1h-1zM5 8h1v1h-1zM6 0h1v2h-1zM6 5h1v2h-1zM6 10h1v2h-1zM7 3h1v2h-1zM7 8h1v2h-1zM7 13h1v2h-1zM8 1h1v1h-1zM8 4h1v1h-1zM8 6h1v1h-1zM8 9h1v1h-1zM8 11h1v1h-1zM8 14h1v1h-1zM10 8h1v1h-1zM10 10h1v1h-1zM10 13h1v1h-1zM11 6h1v1h-1zM11 10h1v2h-1zM12 8h1v2h-1zM12 13h1v2h-1zM13 6h1v1h-1zM13 9h1v1h-1zM13 11h1v1h-1zM13 14h1v1h-1zM0 0h5v5h-5zM1 1v3h3v-3zM2 2h1v1h-1zM10 0h5v5h-5zM11 1v3h3v-3zM12 2h1v1h-1zM0 10h5v5h-5zM1 11v3h3v-3zM2 12h1v1h-1z';

export function certificateDetails(clearance: ClearanceItem, institution: Institution, user: User) {
  const domain = institution.domain ?? `${institution.code.toLowerCase()}.clearus.tech`;
  const ref = clearance.certificate?.ref ?? '';
  return {
    ref,
    link: `${domain}/verify/${ref}`,
    issued: clearance.approvedOn ?? '',
    student: `Matric no. ${user.matricNo ?? user.id} · B.Sc ${user.department} · 400 Level`,
    statement: `has satisfied every requirement of the ${clearance.title} for the ${SESSION} academic session.`,
  };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/** A one-page PDF that holds the picture, written by hand so no PDF library is needed. */
function pictureToPdf(jpeg: Uint8Array, pixels: [number, number], page: [number, number]): Blob {
  const encode = (text: string) => new TextEncoder().encode(text);
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (chunk: Uint8Array) => {
    parts.push(chunk);
    length += chunk.length;
  };
  const object = (body: string, stream?: Uint8Array) => {
    offsets.push(length);
    add(encode(`${offsets.length} 0 obj\n${body}\n`));
    if (stream) {
      add(encode('stream\n'));
      add(stream);
      add(encode('\nendstream\n'));
    }
    add(encode('endobj\n'));
  };
  const draw = encode(`q ${page[0]} 0 0 ${page[1]} 0 0 cm /Im0 Do Q`);
  add(encode('%PDF-1.4\n'));
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page[0]} ${page[1]}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  object(`<< /Type /XObject /Subtype /Image /Width ${pixels[0]} /Height ${pixels[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  object(`<< /Length ${draw.length} >>`, draw);
  const start = length;
  add(encode(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`));
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

/** Draws the certificate exactly as it appears on the page and saves it as a PDF. */
export async function downloadCertificate(clearance: ClearanceItem, institution: Institution, user: User) {
  const width = 748;
  const height = 697;
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext('2d');
  if (!pen) return;
  pen.scale(scale, scale);
  const styles = getComputedStyle(document.body);
  const inter = styles.fontFamily;
  const heading = document.querySelector('.font-jakarta');
  const jakarta = heading ? getComputedStyle(heading).fontFamily : inter;
  const details = certificateDetails(clearance, institution, user);
  await document.fonts.ready;

  const text = (value: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'center') => {
    pen.font = font;
    pen.fillStyle = color;
    pen.textAlign = align;
    pen.textBaseline = 'middle';
    pen.fillText(value, x, y);
  };

  pen.fillStyle = '#FFFFFF';
  pen.fillRect(0, 0, width, height);
  pen.strokeStyle = '#16A34A';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.roundRect(34, 34, 680, 629, 13);
  pen.stroke();

  const centre = width / 2;
  const crest = await loadImage(`/images/${institution.code.toLowerCase()}-crest.png`);
  if (crest) {
    const ratio = Math.min(83 / crest.width, 80 / crest.height);
    pen.drawImage(crest, centre - (crest.width * ratio) / 2, 115 - (crest.height * ratio) / 2, crest.width * ratio, crest.height * ratio);
  }
  text(institution.name.toUpperCase(), centre, 177, `600 12px ${inter}`, '#15803D');
  text('Certificate of Clearance', centre, 218, `800 30px ${jakarta}`, '#13241A');
  text('This is to certify that', centre, 262, `400 14px ${inter}`, '#5E7165');
  text(user.name, centre, 306, `800 30px ${jakarta}`, '#15803D');
  text(details.student, centre, 350, `500 14px ${inter}`, '#33463A');
  text(`has satisfied every requirement of the ${clearance.title} for the`, centre, 386, `400 14px ${inter}`, '#5E7165');
  text(`${SESSION} academic session.`, centre, 408, `400 14px ${inter}`, '#5E7165');

  pen.font = `600 12px ${inter}`;
  const chips = clearance.steps.map((step) => ({ label: step.shortTitle, size: pen.measureText(step.shortTitle).width + 46 }));
  let x = centre - (chips.reduce((sum, chip) => sum + chip.size, 0) + 10 * (chips.length - 1)) / 2;
  for (const chip of chips) {
    pen.beginPath();
    pen.roundRect(x, 433, chip.size, 34, 17);
    pen.fillStyle = '#F0FDF4';
    pen.fill();
    pen.strokeStyle = '#BBF7D0';
    pen.lineWidth = 1;
    pen.stroke();
    pen.strokeStyle = '#15803D';
    pen.lineWidth = 1.75;
    pen.beginPath();
    pen.moveTo(x + 16, 450);
    pen.lineTo(x + 18.5, 452.5);
    pen.lineTo(x + 24, 446.5);
    pen.stroke();
    text(chip.label, x + 33, 450, `600 12px ${inter}`, '#15803D', 'left');
    x += chip.size + 10;
  }

  pen.fillStyle = '#E2EBE5';
  pen.fillRect(75, 503, 598, 1);
  pen.fillStyle = '#8A9A90';
  pen.fillRect(75, 542, 160, 1);
  text(clearance.officer, 75, 561, `500 14px ${inter}`, '#13241A', 'left');
  text(`Issued ${details.issued}`, 75, 587, `400 13px ${inter}`, '#5E7165', 'left');
  pen.strokeStyle = '#C9D8CE';
  pen.lineWidth = 1;
  pen.beginPath();
  pen.roundRect(330.5, 526.5, 87, 87, 8);
  pen.stroke();
  pen.save();
  pen.translate(336.5, 532.5);
  pen.scale(5, 5);
  pen.fillStyle = '#13241A';
  pen.fill(new Path2D(QR_MODULES), 'evenodd');
  pen.restore();
  text('Certificate ref.', 673, 557, `400 13px ${inter}`, '#5E7165', 'right');
  text(details.ref, 673, 581, `700 16px ${jakarta}`, '#13241A', 'right');

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
  if (!jpeg) return;
  const pdf = pictureToPdf(new Uint8Array(await jpeg.arrayBuffer()), [canvas.width, canvas.height], [width, height]);
  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${details.ref}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
