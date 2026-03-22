// ===== STATE =====
let uploadedImages = [];
let logoDataUrl = null;

// ===== IMAGE HANDLING =====
document.getElementById('imageUpload').addEventListener('change', function (e) {
    const files = Array.from(e.target.files).slice(0, 4);
    const previewList = document.getElementById('imagePreviewList');
    previewList.innerHTML = '';
    uploadedImages = [];

    files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = function (ev) {
            uploadedImages.push(ev.target.result);
            const img = document.createElement('img');
            img.src = ev.target.result;
            img.className = 'img-thumb';
            previewList.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
});

document.getElementById('logoUpload').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
        logoDataUrl = ev.target.result;
    };
    reader.readAsDataURL(file);
});

// ===== FORM SUBMISSION =====
document.getElementById('poster-form').addEventListener('submit', function (e) {
    e.preventDefault();
    generatePoster();
});

function generatePoster() {
    const data = {
        title: document.getElementById('posterTitle').value.trim(),
        authors: document.getElementById('authors').value.trim(),
        labName: document.getElementById('labName').value.trim(),
        institution: document.getElementById('institution').value.trim(),
        contactEmail: document.getElementById('contactEmail').value.trim(),
        introduction: document.getElementById('introduction').value.trim(),
        methods: document.getElementById('methods').value.trim(),
        results: document.getElementById('results').value.trim(),
        conclusions: document.getElementById('conclusions').value.trim(),
        references: document.getElementById('references').value.trim(),
        acknowledgments: document.getElementById('acknowledgments').value.trim(),
        figureCaptions: document.getElementById('figureCaptions').value.trim(),
        colorScheme: document.getElementById('colorScheme').value,
        layout: document.getElementById('posterLayout').value,
        lang: document.getElementById('posterLang').value,
    };

    const poster = document.getElementById('poster');
    poster.className = `poster scheme-${data.colorScheme}`;

    if (data.lang === 'en') {
        poster.classList.add('ltr');
        poster.setAttribute('dir', 'ltr');
    } else {
        poster.classList.remove('ltr');
        poster.setAttribute('dir', 'rtl');
    }

    const isHebrew = data.lang === 'he';
    const labels = getLabels(isHebrew);
    const layoutClass = data.layout === 'three-column' ? 'three-column' : 'two-column';
    const captions = data.figureCaptions.split('\n').filter(c => c.trim());

    let html = '';

    // === HEADER ===
    html += `<div class="poster-header">`;
    if (logoDataUrl) {
        html += `<div class="logo-area"><img src="${logoDataUrl}" alt="Logo"></div>`;
    }
    html += `<div class="header-text">`;
    html += `<h1>${escapeHtml(data.title)}</h1>`;
    html += `<div class="authors">${escapeHtml(data.authors)}</div>`;
    html += `<div class="affiliation">${escapeHtml(data.labName)}${data.institution ? ' | ' + escapeHtml(data.institution) : ''}</div>`;
    if (data.contactEmail) {
        html += `<div class="contact">${escapeHtml(data.contactEmail)}</div>`;
    }
    html += `</div></div>`;

    // === BODY ===
    html += `<div class="poster-body ${layoutClass}">`;

    // Introduction
    if (data.introduction) {
        html += buildSection(labels.introduction, data.introduction);
    }

    // Methods
    if (data.methods) {
        html += buildSection(labels.methods, data.methods);
    }

    // Results (text)
    if (data.results) {
        html += buildSection(labels.results, data.results);
    }

    // Figures
    if (uploadedImages.length > 0) {
        html += `<div class="poster-section full-width">`;
        html += `<div class="section-title">${labels.figures}</div>`;
        html += `<div class="poster-figures">`;
        uploadedImages.forEach((src, i) => {
            html += `<div class="figure-item">`;
            html += `<img src="${src}" alt="Figure ${i + 1}">`;
            if (captions[i]) {
                html += `<div class="caption">${escapeHtml(captions[i])}</div>`;
            }
            html += `</div>`;
        });
        html += `</div></div>`;
    }

    // Conclusions
    if (data.conclusions) {
        html += buildSection(labels.conclusions, data.conclusions);
    }

    // Acknowledgments
    if (data.acknowledgments) {
        html += buildSection(labels.acknowledgments, data.acknowledgments);
    }

    // References
    if (data.references) {
        html += buildSection(labels.references, data.references, true);
    }

    html += `</div>`;

    // === FOOTER ===
    html += `<div class="poster-footer">`;
    if (isHebrew) {
        html += `נוצר באמצעות יוצר הפוסטרים המדעיים`;
    } else {
        html += `Created with Scientific Poster Generator`;
    }
    html += `</div>`;

    poster.innerHTML = html;

    // Show preview
    document.getElementById('form-section').style.display = 'none';
    document.getElementById('preview-section').style.display = 'block';
    window.scrollTo(0, 0);
}

function buildSection(title, content, small) {
    let html = `<div class="poster-section">`;
    html += `<div class="section-title">${title}</div>`;
    html += `<div class="section-content" ${small ? 'style="font-size:0.73rem"' : ''}>${escapeHtml(content)}</div>`;
    html += `</div>`;
    return html;
}

function getLabels(isHebrew) {
    if (isHebrew) {
        return {
            introduction: 'מבוא',
            methods: 'שיטות',
            results: 'תוצאות',
            figures: 'איורים',
            conclusions: 'מסקנות',
            acknowledgments: 'תודות',
            references: 'מקורות',
        };
    }
    return {
        introduction: 'Introduction',
        methods: 'Methods',
        results: 'Results',
        figures: 'Figures',
        conclusions: 'Conclusions',
        acknowledgments: 'Acknowledgments',
        references: 'References',
    };
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== NAVIGATION =====
function goBack() {
    document.getElementById('preview-section').style.display = 'none';
    document.getElementById('form-section').style.display = 'block';
    window.scrollTo(0, 0);
}

// ===== DOWNLOAD AS PDF =====
async function downloadPoster() {
    const poster = document.getElementById('poster');
    const btn = document.querySelector('.toolbar-btn.primary');
    btn.textContent = '...מייצר PDF';
    btn.disabled = true;

    try {
        const canvas = await html2canvas(poster, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
        });

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;

        // Calculate dimensions to fit A0-ish poster proportions
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;

        // Use A1 size in mm as base (594 x 841)
        let pdfWidth = 594;
        let pdfHeight = pdfWidth / ratio;

        if (pdfHeight < 841) {
            pdfHeight = 841;
            pdfWidth = pdfHeight * ratio;
        }

        const pdf = new jsPDF({
            orientation: pdfHeight > pdfWidth ? 'portrait' : 'landscape',
            unit: 'mm',
            format: [pdfWidth, pdfHeight],
        });

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('scientific-poster.pdf');
    } catch (err) {
        console.error('PDF generation failed:', err);
        alert('שגיאה ביצירת PDF. נסה שוב.');
    }

    btn.textContent = '⬇ הורד כ-PDF';
    btn.disabled = false;
}

// ===== PRINT =====
function printPoster() {
    window.print();
}
