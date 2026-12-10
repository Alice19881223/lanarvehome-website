(() => {
  const specs = [
    { material: 'Neoprene', size: 33 },
    { material: 'Faux Leather', size: 33 },
    { material: 'Faux Leather', size: 31 },
    { material: 'Neoprene', size: 20, travel: true },
    { material: 'Neoprene', size: 31 },
  ];

  const palettes = {
    rose: 'blush pink and warm neutrals',
    linen: 'powder blue and porcelain white',
    maple: 'ivory and champagne',
    stone: 'soft sage and pearl',
  };

  const collectionNotes = {
    leopard: 'Dress the table with a little wildness and let the tiles bring everyone closer.',
    floral: 'Set out the tiles as you would set a garden table, ready for an afternoon that lingers.',
    classic: 'Bring a quiet sense of occasion to the table, from the first shuffle to the last hand.',
    kids: 'There’s a small story to discover between turns and room for another hand before bedtime.',
    plush: 'Set the scene for a cozy afternoon, with the promise of one more hand before the evening ends.',
    festival: 'Let the table become part of the celebration, with a design that makes the next gathering feel like a tradition.',
  };

  const params = new URLSearchParams(location.search);
  const collection = params.get('collection');
  const slug = params.get('mat');
  if (!Object.hasOwn(productCatalog, collection) || !Object.hasOwn(productCatalog[collection], slug)) return;

  const product = productCatalog[collection][slug];
  const byId = id => document.getElementById(id);
  const productUrl = (route, id) => `product.html?collection=${encodeURIComponent(route)}&mat=${encodeURIComponent(id)}`;
  const collectionName = collection[0].toUpperCase() + collection.slice(1);
  const collectionLink = byId('product-collection');
  collectionLink.href = `${collection}.html${product.section ? '#' + product.section : ''}`;
  collectionLink.textContent = collectionName;
  document.title = `${product.name} Mahjong Mat — Lanarve Home`;
  byId('product-series').textContent = product.series;
  byId('product-title').textContent = product.name;

  const image = byId('product-artwork');
  image.src = product.image;
  image.alt = product.alt;

  const preview = byId('product-image');
  preview.dataset.setting = product.setting;
  preview.dataset.tiles = product.tiles;
  preview.toggleAttribute('data-contour', Boolean(product.sceneArt));
  preview.style.setProperty('--mat-art', `url("${product.sceneArt || product.image}")`);
  const viewButtons = document.querySelectorAll('.product-view-options button');
  viewButtons.forEach(button => button.addEventListener('click', () => {
    preview.classList.toggle('product-image--styled', button.dataset.view === 'scene');
    viewButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  }));

  const selectSpec = spec => {
    byId('product-dimensions').textContent = `${spec.size}″ × ${spec.size}″${spec.travel ? ' · Travel' : ''}`;
    byId('product-material').textContent = spec.material;
  };

  const options = byId('product-options');
  specs.forEach((spec, index) => {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'mat-spec';
    radio.checked = index === 0;
    radio.addEventListener('change', () => selectSpec(spec));
    const text = document.createElement('span');
    text.textContent = `${spec.material}${spec.travel ? ' Travel Size' : ''} — ${spec.size}″ × ${spec.size}″`;
    label.append(radio, text);
    options.append(label);
  });
  selectSpec(specs[0]);

  const hasArtworkNote = !product.alt.toLowerCase().startsWith(product.name.toLowerCase());
  const opening = hasArtworkNote
    ? `The picture begins with ${product.alt[0].toLowerCase() + product.alt.slice(1).replace(/\.$/, '')}.`
    : `${product.name} brings the spirit of ${product.series} to the mahjong table.`;
  byId('product-description').textContent = `${opening} ${collectionNotes[collection]}`;
  const reasons = [
    hasArtworkNote ? product.alt.replace(/\.$/, '') : `An illustrated design from the ${product.series} series`,
    `Pairs beautifully with ${palettes[product.setting]} table accents`,
    product.sceneArt ? 'A shaped outline that follows the artwork' : 'A clean outer edge that frames the design',
  ];
  for (const reason of reasons) {
    const item = document.createElement('li');
    item.textContent = reason;
    byId('product-reasons').append(item);
  }

  const matches = Object.entries(productCatalog).flatMap(([route, products]) =>
    Object.entries(products).map(([id, design]) => ({
      route, id, design,
      score: (route === collection ? 4 : 0) +
        (design.series === product.series ? 6 : 0) +
        (design.tiles === product.tiles ? 3 : 0) +
        (design.setting === product.setting ? 2 : 0),
    }))
  ).sort((a, b) => b.score - a.score);

  const seen = new Set([product.image]);
  const recommendations = byId('product-recommendations');
  for (const { route, id, design } of matches) {
    if (seen.has(design.image)) continue;
    seen.add(design.image);
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'design-card';
    link.href = productUrl(route, id);
    const thumbnail = document.createElement('img');
    thumbnail.src = design.image;
    thumbnail.alt = '';
    thumbnail.width = 300;
    thumbnail.height = 300;
    thumbnail.loading = 'lazy';
    const name = document.createElement('h3');
    name.textContent = design.name;
    link.append(thumbnail, name);
    item.append(link);
    recommendations.append(item);
    if (recommendations.childElementCount === 4) break;
  }

  byId('product-unavailable').hidden = true;
  byId('product').hidden = false;
})();
