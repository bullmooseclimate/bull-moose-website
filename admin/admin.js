
let data;
let saving = false;

const $ = id => document.getElementById(id);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

async function init() {
  $('save').disabled = true;

  try {
    const r = await fetch('/api/admin/content', {
      cache: 'no-store'
    });

    if (!r.ok) {
      throw Error('Could not load content. Check Cloudflare Access and API configuration.');
    }

    data = await r.json();

    if (!Array.isArray(data.categories)) {
      throw Error('Website categories could not be loaded.');
    }

    data.settings = data.settings || {};
    data.business = data.business || {};
    data.about = data.about || {};
    data.maintenance = data.maintenance || {};

    for (const key of ['services', 'products', 'projects', 'testimonials']) {
      if (!Array.isArray(data[key])) {
        data[key] = [];
      }
    }

    loadSettings();
    render();

    $('save').disabled = false;
    $('status').textContent = 'Website content loaded.';

  } catch (e) {
    $('status').textContent = e.message;
  }
}

function renderSlides() {
  const root = $('slides');
  root.innerHTML = '';

  data.categories.forEach((s, i) => {

    if (!Array.isArray(s.contentItems)) {
      s.contentItems = [];
    }

    const el = document.createElement('div');
    el.className = 'item';

    el.innerHTML = `
      <div class="item-head">
        <h3>Category ${i + 1}: ${esc(s.label || s.title)}</h3>
        <div>
          <button type="button" data-up>Move up</button>
          <button type="button" data-down>Move down</button>
          <button type="button" class="remove">Remove category</button>
        </div>
      </div>

      <div class="fields">

        <label>Button label
          <input data-k="label" value="${esc(s.label)}">
        </label>

        <label>Hero image path or URL
          <input data-k="image" value="${esc(s.image)}">
        </label>

        <label>Small introductory line
          <input data-k="eyebrow" value="${esc(s.eyebrow)}">
        </label>

        <label>Slideshow headline
          <input data-k="title" value="${esc(s.title)}">
        </label>

        <label class="wide">Slideshow description
          <textarea data-k="description">${esc(s.description)}</textarea>
        </label>

        <label>Slideshow button text
          <input data-k="buttonText" value="${esc(s.buttonText)}">
        </label>

        <label>Slideshow button link
          <input data-k="link" value="${esc(s.link)}">
        </label>

        <label>Content heading below buttons
          <input data-k="contentTitle" value="${esc(s.contentTitle)}">
        </label>

        <label>Content intro line
          <input data-k="contentEyebrow" value="${esc(s.contentEyebrow)}">
        </label>

        <label class="wide">Content introduction
          <textarea data-k="contentDescription">${esc(s.contentDescription)}</textarea>
        </label>

      </div>

      <label class="check">
        <input data-k="visible" type="checkbox" ${s.visible !== false ? 'checked' : ''}>
        Show this category on the website
      </label>

      <div class="subitems">
        <h4>Photos, information and links underneath this category</h4>
        <div class="content-items"></div>
        <button type="button" class="add-content">
          ＋ Add photo / information / link
        </button>
      </div>
    `;

    el.querySelectorAll('[data-k]').forEach(x => {
      x.oninput = () => {
        s[x.dataset.k] = x.type === 'checkbox'
          ? x.checked
          : x.value;
      };
    });

    el.querySelector('[data-up]').disabled = i === 0;

    el.querySelector('[data-down]').disabled =
      i === data.categories.length - 1;

    el.querySelector('[data-up]').onclick = () => {
      move(data.categories, i, -1);
    };

    el.querySelector('[data-down]').onclick = () => {
      move(data.categories, i, 1);
    };

    el.querySelector('.remove').onclick = () => {
      if (data.categories.length <= 1) {
        alert('At least one category must remain.');
        return;
      }

      if (confirm('Remove this category and its content?')) {
        data.categories.splice(i, 1);
        render();
      }
    };

    el.querySelector('.add-content').onclick = () => {
      s.contentItems.push({
        title: 'New item',
        description: '',
        image: '',
        link: '',
        linkText: 'Learn more',
        visible: true
      });

      render();
    };

    const sub = el.querySelector('.content-items');

    s.contentItems.forEach((item, j) => {

      const box = document.createElement('div');
      box.className = 'subitem';

      box.innerHTML = `
        <div class="item-head">
          <strong>Content item ${j + 1}</strong>
          <button type="button" class="remove">Remove item</button>
        </div>

        <div class="fields">

          <label>Heading
            <input data-k="title" value="${esc(item.title)}">
          </label>

          <label>Photo path or URL
            <input data-k="image" value="${esc(item.image)}">
          </label>

          <label class="wide">Description
            <textarea data-k="description">${esc(item.description)}</textarea>
          </label>

          <label>Link destination (optional)
            <input data-k="link" value="${esc(item.link)}" placeholder="/contact.html or https://...">
          </label>

          <label>Link wording
            <input data-k="linkText" value="${esc(item.linkText || 'Learn more')}">
          </label>

        </div>

        <label class="check">
          <input data-k="visible" type="checkbox" ${item.visible !== false ? 'checked' : ''}>
          Show this item
        </label>
      `;

      box.querySelectorAll('[data-k]').forEach(x => {
        x.oninput = () => {
          item[x.dataset.k] = x.type === 'checkbox'
            ? x.checked
            : x.value;
        };
      });

      box.querySelector('.remove').onclick = () => {
        if (confirm('Remove this content item?')) {
          s.contentItems.splice(j, 1);
          render();
        }
      };

      sub.appendChild(box);
    });

    root.appendChild(el);
  });
}

function move(arr, i, delta) {
  const j = i + delta;

  if (j < 0 || j >= arr.length) return;

  [arr[i], arr[j]] = [arr[j], arr[i]];

  render();
}

function editor(list, id, fields) {

  $(id).innerHTML = '';

  data[list].forEach((obj, i) => {

    const el = document.createElement('div');
    el.className = 'item';

    el.innerHTML = `
      <div class="item-head">
        <h3>${list.slice(0, -1)} ${i + 1}</h3>
        <button type="button" class="remove">Remove</button>
      </div>

      <div class="fields">
        ${fields.map(([k, label, multi]) => `
          <label>${label}
            ${multi
              ? `<textarea data-k="${k}">${esc(obj[k])}</textarea>`
              : `<input data-k="${k}" value="${esc(obj[k])}">`
            }
          </label>
        `).join('')}
      </div>

      <label class="check">
        <input data-k="visible" type="checkbox" ${obj.visible !== false ? 'checked' : ''}>
        Visible on website
      </label>
    `;

    el.querySelectorAll('[data-k]').forEach(x => {
      x.oninput = () => {
        obj[x.dataset.k] = x.type === 'checkbox'
          ? x.checked
          : x.value;
      };
    });

    el.querySelector('.remove').onclick = () => {
      if (confirm('Remove this item?')) {
        data[list].splice(i, 1);
        render();
      }
    };

    $(id).appendChild(el);
  });
}

function loadSettings() {
  $('reviewScore').value = data.reviewSummary?.score || '';
  $('reviewCount').value = data.reviewSummary?.count || '';
  $('reviewDate').value = data.reviewSummary?.date || '';

  $('interval').value =
    (data.settings.slideInterval || 5000) / 1000;

  $('autoRotate').checked =
    data.settings.autoRotate !== false;

  $('email').value = data.business.email || '';
  $('phone').value = data.business.phone || '';
  $('area').value = data.business.serviceArea || '';

  $('formEndpoint').value =
    data.settings.formspreeEndpoint || '';

  $('aboutTitle').value = data.about.title || '';
  $('aboutText').value = data.about.description || '';

  $('maintenanceTitle').value =
    data.maintenance.title || '';

  $('maintenanceText').value =
    data.maintenance.description || '';
}

function render() {

  renderSlides();

  editor('services', 'services', [
    ['title', 'Service title'],
    ['description', 'Description', true]
  ]);

  editor('products', 'products', [
    ['title', 'Product / model name'],
    ['image', 'Image path or URL'],
    ['description', 'Description', true],
    ['details', 'Confirmed specifications / details', true]
  ]);

  editor('projects', 'projects', [
    ['title', 'Project title'],
    ['image', 'Image path or URL'],
    ['description', 'Description', true]
  ]);

  editor('testimonials', 'testimonials', [
    ['name', 'Customer name or initials'],
    ['quote', 'Approved comment', true],
    ['rating', 'Customer’s star rating (optional, 1 to 5)']
  ]);
}

$('addSlide').onclick = () => {

  if (!data || saving) return;

  data.categories.push({
    id: 'category-' + Date.now(),
    label: 'New category',
    image: '',
    eyebrow: '',
    title: 'New headline',
    description: '',
    buttonText: 'Learn more',
    link: '/contact.html',
    visible: true,
    contentTitle: '',
    contentEyebrow: 'Explore',
    contentDescription: '',
    contentItems: []
  });

  render();
};

$('addService').onclick = () => {

  if (!data || saving) return;

  data.services.push({
    title: 'New service',
    description: ''
  });

  render();
};

$('addProduct').onclick = () => {

  if (!data || saving) return;

  data.products.push({
    title: 'New product',
    image: '',
    description: '',
    details: '',
    visible: true
  });

  render();
};

$('addProject').onclick = () => {

  if (!data || saving) return;

  data.projects.push({
    title: 'New project',
    image: '',
    description: '',
    visible: true
  });

  render();
};

$('addTestimonial').onclick = () => {

  if (!data || saving) return;

  data.testimonials.push({
    name: '',
    quote: '',
    visible: false
  });

  render();
};

$('uploadImage').onclick = async () => {

  const button = $('uploadImage');
  const f = $('imageFile').files[0];

  if (button.disabled) return;

  if (!f) {
    $('uploadResult').textContent = 'Choose an image first.';
    return;
  }

  if (f.size > 5 * 1024 * 1024) {
    $('uploadResult').textContent =
      'Please choose an image under 5 MB.';
    return;
  }

  const form = new FormData();
  form.append('file', f);

  button.disabled = true;
  $('uploadResult').textContent = 'Uploading…';

  try {

    const r = await fetch('/api/admin/upload', {
      method: 'POST',
      body: form
    });

    const j = await r.json();

    if (!r.ok) {
      throw Error(j.error || 'Upload failed');
    }

    $('uploadResult').textContent =
      'Uploaded: ' + j.path +
      ' — copy this path into the appropriate image field.';

  } catch (e) {

    $('uploadResult').textContent =
      'Upload failed: ' + e.message;

  } finally {

    button.disabled = false;
  }
};

$('save').onclick = async () => {

  if (!data || saving) return;

  const interval = Number($('interval').value);

  if (!Number.isFinite(interval) || interval < 3) {
    $('status').textContent =
      'Please enter a slideshow interval of at least 3 seconds.';
    return;
  }

  if (!data.categories.some(category => category.visible !== false)) {
    $('status').textContent =
      'At least one slideshow category must remain visible.';
    return;
  }

  if (data.testimonials.some(t => (t.visible === true && !t.quote?.trim()) ||
      (t.rating && !/^[1-5]$/.test(t.rating)))) {
    $('status').textContent = 'Add a comment for each visible testimonial and use whole stars from 1 to 5 or leave stars blank.';
    return;
  }
  const score = $('reviewScore'), count = $('reviewCount'), date = $('reviewDate');
  if (date.value && (!score.value || !count.value || !score.checkValidity() || !count.checkValidity())) {
    $('status').textContent = 'Check the Google rating and total review count.';
    return;
  }
  data.reviewSummary = {score:score.value, count:count.value, date:date.value};
  data.settings.slideInterval = interval * 1000;
  data.settings.autoRotate = $('autoRotate').checked;

  data.settings.formspreeEndpoint =
    $('formEndpoint').value.trim();

  Object.assign(data.business, {
    email: $('email').value.trim(),
    phone: $('phone').value.trim(),
    serviceArea: $('area').value.trim()
  });

  Object.assign(data.about, {
    title: $('aboutTitle').value,
    description: $('aboutText').value
  });

  Object.assign(data.maintenance, {
    title: $('maintenanceTitle').value,
    description: $('maintenanceText').value
  });

  saving = true;
  $('save').disabled = true;
  $('status').textContent = 'Saving…';

  try {

    const r = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!r.ok) {
      throw Error(await r.text());
    }

    $('status').textContent =
      'Saved. Website content has been committed to GitHub. Allow time for deployment.';

  } catch (e) {

    $('status').textContent =
      'Save failed: ' + e.message;

  } finally {

    saving = false;
    $('save').disabled = false;
  }
};

init();
