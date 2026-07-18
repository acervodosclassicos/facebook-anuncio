import satori from 'satori';
import { html } from 'satori-html';
import { Resvg } from '@resvg/resvg-js';
import { formatCurrency } from './utils';

export async function generateOgImage(ad: any, fontBuffer: ArrayBuffer) {
  let images = ad.images?.map((img: any) => img.url) || [];
  
  // Decide mosaic layout based on number of images
  let gridCols = 1;
  let gridRows = 1;
  let sliceCount = 1;

  if (images.length >= 12) { gridCols = 4; gridRows = 3; sliceCount = 12; }
  else if (images.length >= 9) { gridCols = 3; gridRows = 3; sliceCount = 9; }
  else if (images.length >= 6) { gridCols = 3; gridRows = 2; sliceCount = 6; }
  else if (images.length >= 4) { gridCols = 2; gridRows = 2; sliceCount = 4; }
  else if (images.length > 0) { sliceCount = 1; } // 1x1

  const mosaicImages = images.slice(0, sliceCount);
  const remainingCount = images.length - sliceCount;

  // Render images inside a flex layout
  // Satori doesn't support grid, so we use flex rows/cols.
  const rowsHtml = [];
  let k = 0;
  for (let r = 0; r < gridRows; r++) {
    const colsHtml = [];
    for (let c = 0; c < gridCols; c++) {
      if (k < mosaicImages.length) {
        colsHtml.push(`
          <div style="flex: 1; display: flex; padding: 2px;">
            <img src="${mosaicImages[k]}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);" />
          </div>
        `);
      }
      k++;
    }
    rowsHtml.push(`
      <div style="display: flex; flex-direction: row; flex: 1; width: 100%;">
        ${colsHtml.join('')}
      </div>
    `);
  }

  const extraBadge = remainingCount > 0 ? `
    <div style="position: absolute; bottom: 20px; right: 20px; background: rgba(0,0,0,0.8); color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; border: 2px solid #F27D26; font-size: 20px;">
      +${remainingCount} Fotos
    </div>
  ` : '';

  const priceText = ad.show_price && ad.price ? formatCurrency(ad.price) : 'CONSULTE DISPONIBILIDADE';

  const markup = html`
    <div style="display: flex; width: 1200px; height: 630px; background-color: #050505; color: white; font-family: 'Inter';">
      <!-- Left side: Information -->
      <div style="display: flex; flex-direction: column; width: 500px; padding: 40px; justify-content: space-between; border-right: 1px solid #222;">
        
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <!-- Logo area -->
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="display: flex; width: 60px; height: 60px; background-color: #F27D26; border-radius: 12px; align-items: center; justify-content: center; font-size: 28px; font-weight: 900; color: black; transform: rotate(-5deg);">
              AC
            </div>
            <div style="display: flex; flex-direction: column;">
              <span style="font-size: 24px; font-weight: 900; letter-spacing: -1px; color: white;">ACERVO DOS <span style="color: #F27D26;">CLÁSSICOS</span></span>
              <span style="font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 2px;">Peças Genuínas</span>
            </div>
          </div>

          <!-- Title & Category -->
          <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 40px;">
            <div style="display: flex;">
              <span style="background-color: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; color: #F27D26; text-transform: uppercase; letter-spacing: 2px;">
                ${ad.category?.name || 'Peça'}
              </span>
            </div>
            <h1 style="font-size: 42px; font-weight: 300; line-height: 1.2; margin: 0; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${ad.title}
            </h1>
          </div>
        </div>

        <!-- Bottom badges -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="display: flex; padding: 12px 24px; background-color: #111; border: 1px solid #333; border-radius: 8px; font-size: 24px; font-weight: 800; color: ${ad.show_price && ad.price ? 'white' : '#F27D26'};">
              ${priceText}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 20px;">
            <div style="display: flex; align-items: center; gap: 8px; font-size: 16px; color: #aaa; font-weight: 700; text-transform: uppercase;">
              <span style="color: #F27D26;">✓</span> ENVIAMOS PARA TODO O BRASIL
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 16px; color: #aaa; font-weight: 700; text-transform: uppercase;">
              <span style="color: #F27D26;">✓</span> NOTA FISCAL
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 16px; color: #aaa; font-weight: 700; text-transform: uppercase;">
              <span style="color: #F27D26;">✓</span> ATENDIMENTO VIA WHATSAPP
            </div>
          </div>
        </div>

      </div>
      
      <!-- Right side: Images -->
      <div style="display: flex; flex-direction: column; width: 700px; padding: 20px; background-color: #111; position: relative;">
        ${rowsHtml.join('')}
        ${extraBadge}
      </div>
    </div>
  `;

  const svg = await satori(markup, {
    width: 1200,
    height: 630,
    fonts: [
      {
        name: 'Inter',
        data: fontBuffer,
        weight: 400,
        style: 'normal',
      },
    ],
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  return pngBuffer;
}
