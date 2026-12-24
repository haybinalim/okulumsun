/** Türkçe ekranlarının ortak başlık bileşeni (Adım 64–65). YALNIZ bayraklı derlemede. */
export function Baslik({ baslik, alt }: { baslik: string; alt?: string }) {
  return (
    <header data-yetiskin="" style={{ textAlign: 'center', flex: '0 0 auto' }}>
      <h1 style={{ margin: 0, fontSize: 'calc(var(--text-ui) * 1.1)' }}>{baslik}</h1>
      {alt && (
        <p style={{ margin: '0.3em 0 0', fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
          {alt}
        </p>
      )}
    </header>
  );
}
