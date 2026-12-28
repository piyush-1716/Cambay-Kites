/** Missing pages still answer 200 (single-page app), so tell Google not to index them. React moves these into <head>. */
export function NotFoundHead() {
  return (
    <>
      <title>Page not found — Khambhati Kites</title>
      <meta name="robots" content="noindex" />
    </>
  );
}
