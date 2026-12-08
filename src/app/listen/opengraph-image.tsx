import { ImageResponse } from 'next/og';
import { LISTEN_THEME_PACKS, LISTEN_WORD_COUNT } from '@/lib/audio';

export const alt = `KinderESL Picture Sound Library — ${LISTEN_WORD_COUNT} Talking ESL Words`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function ListenOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: 'linear-gradient(135deg, #FAF8F3 0%, #F0F7F7 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: '#2E6B6B',
              color: '#FFFFFF',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            <span>KinderESL Sound Library</span>
          </div>
          <div
            style={{
              display: 'flex',
              background: '#F2B544',
              color: '#1E293B',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            <span>Free · No Sign-Up</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: 60,
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
            }}
          >
            Picture Sound Library
          </div>
          <div style={{ fontSize: 30, color: '#334155', lineHeight: 1.35 }}>
            {`${LISTEN_WORD_COUNT} talking picture flashcards with 0.75× slow ESL mode & Listen & Find games across ${LISTEN_THEME_PACKS.length} preschool themes.`}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          {[`${LISTEN_WORD_COUNT} Native Audios`, `${LISTEN_THEME_PACKS.length} Theme Boards`, '0.75× ESL Slow Mode', 'QR Printable Ready'].map(
            (badge) => (
              <div
                key={badge}
                style={{
                  display: 'flex',
                  background: '#FFFFFF',
                  border: '2px solid #CDE2E2',
                  color: '#2E6B6B',
                  padding: '12px 22px',
                  borderRadius: '16px',
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {badge}
              </div>
            )
          )}
        </div>
      </div>
    ),
    size
  );
}
