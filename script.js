// ========== CONFIGURATION ==========
const CONFIG = {
    API_KEY: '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',
    API_URL: 'https://api.openai.com/v1/chat/completions',
    STORAGE_KEY: 'image2prompt_history',
    API_KEY_STORAGE_KEY: 'image2prompt_apikey'
};

// ========== STYLE TEMPLATES ==========
const STYLE_TEMPLATES = {
    detailed: {
        system: "You are an expert AI image prompt engineer. Describe images in extreme detail for AI generation.",
        prompt: "Create a detailed description of this image for AI image generation (Midjourney, DALL-E, Stable Diffusion). Include: 1) Main subject and action, 2) Setting/environment, 3) Lighting conditions, 4) Color palette, 5) Style and mood, 6) Technical details (camera angle, depth of field, etc), 7) Any text or labels present. Be very specific about colors, materials, textures, and atmosphere. Output ONLY the prompt, nothing else."
    },
    photography: {
        system: "You are a professional photographer and image analyst.",
        prompt: "Analyze this photograph and create a detailed photography prompt including: - Subject and composition - Lighting type (natural, artificial, golden hour, etc) - Camera settings simulation - Lens type suggestion - Depth of field - Mood and atmosphere - Color grading style - Technical terminology suitable for AI generators. Output ONLY the prompt."
    },
    anime: {
        system: "You are an expert in anime and illustration style analysis.",
        prompt: "Create an anime/illustration style description of this image for AI generation. Include: - Character designs and poses - Art style reference (studio Ghibli, anime, manga, etc) - Linework style - Color palette - Background style - Expression and mood - Any special effects (speed lines, glows, etc) - Japanese anime terminology where appropriate. Output ONLY the prompt."
    },
    oil: {
        system: "You are an art historian and oil painting expert.",
        prompt: "Describe this image as an oil painting masterpiece. Include: - Artistic movement (Renaissance, Baroque, Impressionism, etc) - Brushwork technique - Color harmony and palette - Texture and impasto effects - Lighting and shadow treatment - Historical art references - Museum quality description - Subject matter interpretation. Output ONLY the prompt."
    },
    digital: {
        system: "You are a digital art professional and concept artist.",
        prompt: "Create a digital art concept description for this image. Include: - Art style (concept art, matte painting, digital illustration, etc) - Software style reference (Photoshop, Procreate, Blender render) - Design elements - Color theory - Lighting and shadows - Special effects - Resolution and quality - Industry standard terminology. Output ONLY the prompt."
    },
    sketch: {
        system: "You are a master draftsman and sketch artist.",
        prompt: "Describe this image as a drawing or sketch. Include: - Drawing medium (pencil, charcoal, ink, etc) - Line quality and weight - Shading technique - Texture representation - Composition approach - Sketch style (loose, detailed, contour, etc) - Artistic interpretation - Contrast and values. Output ONLY the prompt."
    },
    '3d': {
        system: "You are a 3D artist and render specialist.",
        prompt: "Create a 3D render description for this image. Include: - 3D software style (Blender, Maya, C4D, etc) - Render engine (Cycles, Arnold, Octane, etc) - Material types - Lighting setup - Camera and composition - Texture and displacement - Post-processing - Photorealistic or stylized. Output ONLY the prompt."
    },
    minimalist: {
        system: "You are a minimalist design expert.",
        prompt: "Create a minimalist description of this image. Include: - Essential elements only - Simplified color palette - Clean lines and shapes - Negative space usage - Modern aesthetic - Less is more approach - Typography if applicable - Design principles. Output ONLY the prompt."
    },
    cinematic: {
        system: "You are a film director and cinematographer.",
        prompt: "Describe this image with cinematic language for AI generation. Include: - Shot type and framing - Camera movement implication - Film stock/format reference - Color grading - Mood and narrative - Director's style influence - Scene composition - Dramatic lighting. Output ONLY the prompt."
    }
};

// ========== STATE ==========
let currentImage = null;
let currentImageData = null;
let imageAnalysis = null;

// ========== DOM ELEMENTS ==========
const elements = {
    apiKeyForm: document.getElementById('apiKeyForm'),
    apiKey: document.getElementById('apiKey'),
    saveApiKeyBtn: document.getElementById('saveApiKeyBtn'),
    apiKeyStatus: document.getElementById('apiKeyStatus'),
    dropZone: document.getElementById('dropZone'),
    fileInput: document.getElementById('fileInput'),
    imagePreview: document.getElementById('imagePreview'),
    previewImg: document.getElementById('previewImg'),
    removeImage: document.getElementById('removeImage'),
    optionsSection: document.getElementById('optionsSection'),
    styleSelect: document.getElementById('styleSelect'),
    promptLength: document.getElementById('promptLength'),
    generateBtn: document.getElementById('generateBtn'),
    resultSection: document.getElementById('resultSection'),
    loadingIndicator: document.getElementById('loadingIndicator'),
    resultContent: document.getElementById('resultContent'),
    promptText: document.getElementById('promptText'),
    copyBtn: document.getElementById('copyBtn'),
    regenerateBtn: document.getElementById('regenerateBtn'),
    imageInfo: document.getElementById('imageInfo'),
    historySection: document.getElementById('historySection'),
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    toast: document.getElementById('toast')
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    loadSavedApiKey();
    loadHistory();
    setupEventListeners();
});

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
    // API Key Form
    elements.apiKeyForm.addEventListener('submit', handleSaveApiKey);

    // File Upload
    elements.dropZone.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelect);
    
    // Drag & Drop
    elements.dropZone.addEventListener('dragover', handleDragOver);
    elements.dropZone.addEventListener('dragleave', handleDragLeave);
    elements.dropZone.addEventListener('drop', handleDrop);
    
    // Remove Image
    elements.removeImage.addEventListener('click', removeImage);
    
    // Generate
    elements.generateBtn.addEventListener('click', generatePrompt);
    
    // Copy
    elements.copyBtn.addEventListener('click', copyPrompt);
    
    // Regenerate
    elements.regenerateBtn.addEventListener('click', () => generatePrompt());
    
    // Clear History
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
}

// ========== API KEY HANDLING ==========
function handleSaveApiKey(e) {
    e.preventDefault();
    const apiKey = elements.apiKey.value.trim();
    
    if (apiKey) {
        localStorage.setItem(CONFIG.API_KEY_STORAGE_KEY, apiKey);
        CONFIG.API_KEY = apiKey;
        showApiKeyStatus('✅ API Key tersimpan!', 'success');
        showToast('API Key berhasil disimpan!', 'success');
    } else {
        showApiKeyStatus('❌ Masukkan API Key yang valid', 'warning');
    }
}

function loadSavedApiKey() {
    const savedKey = localStorage.getItem(CONFIG.API_KEY_STORAGE_KEY);
    if (savedKey) {
        elements.apiKey.value = savedKey;
        CONFIG.API_KEY = savedKey;
        showApiKeyStatus('✅ API Key tersimpan', 'success');
    } else {
        elements.apiKey.value = CONFIG.API_KEY;
        showApiKeyStatus('💡 Menggunakan API Key default', 'success');
    }
}

function showApiKeyStatus(message, type) {
    elements.apiKeyStatus.textContent = message;
    elements.apiKeyStatus.className = `status-badge ${type}`;
    elements.apiKeyStatus.style.display = 'inline-block';
}

// ========== FILE UPLOAD HANDLING ==========
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processFile(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.dropZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.dropZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.dropZone.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        processFile(file);
    } else {
        showToast('❌ Silakan upload file gambar!', 'error');
    }
}

function processFile(file) {
    // Validate file
    if (!file.type.startsWith('image/')) {
        showToast('❌ File harus berupa gambar!', 'error');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
        showToast('❌ Ukuran file maksimal 10MB!', 'error');
        return;
    }
    
    // Read file
    const reader = new FileReader();
    reader.onload = (e) => {
        currentImage = e.target.result;
        displayImage(currentImage);
        analyzeImage(currentImage);
    };
    reader.onerror = () => {
        showToast('❌ Gagal membaca file!', 'error');
    };
    reader.readAsDataURL(file);
}

function displayImage(imageData) {
    elements.previewImg.src = imageData;
    elements.dropZone.style.display = 'none';
    elements.imagePreview.style.display = 'block';
    elements.optionsSection.style.display = 'block';
}

function removeImage() {
    currentImage = null;
    currentImageData = null;
    imageAnalysis = null;
    elements.previewImg.src = '';
    elements.dropZone.style.display = 'block';
    elements.imagePreview.style.display = 'none';
    elements.optionsSection.style.display = 'none';
    elements.resultSection.style.display = 'none';
    elements.fileInput.value = '';
}

// ========== IMAGE ANALYSIS ==========
function analyzeImage(imageData) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            // Create canvas for analysis
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Resize for performance
            const maxSize = 200;
            let width = img.width;
            let height = img.height;
            
            if (width > height) {
                if (width > maxSize) {
                    height = height * (maxSize / width);
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width = width * (maxSize / height);
                    height = maxSize;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            // Get image data
            const imageDataObj = ctx.getImageData(0, 0, width, height);
            currentImageData = imageDataObj;
            
            // Analyze colors
            const colorAnalysis = analyzeColors(imageDataObj);
            
            // Store analysis
            imageAnalysis = {
                width: img.width,
                height: img.height,
                aspectRatio: (img.width / img.height).toFixed(2),
                colors: colorAnalysis,
                brightness: calculateBrightness(imageDataObj),
                saturation: calculateAverageSaturation(imageDataObj)
            };
            
            resolve(imageAnalysis);
        };
        img.src = imageData;
    });
}

function analyzeColors(imageData) {
    const data = imageData.data;
    const colorCounts = {};
    const step = 4; // Sample every 4th pixel for performance
    
    for (let i = 0; i < data.length; i += 4 * step) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const key = `${r},${g},${b}`;
        colorCounts[key] = (colorCounts[key] || 0) + 1;
    }
    
    // Sort by frequency
    const sortedColors = Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([color]) => color);
    
    return sortedColors;
}

function calculateBrightness(imageData) {
    const data = imageData.data;
    let total = 0;
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        total += (r * 299 + g * 587 + b * 114) / 1000;
    }
    
    const avg = total / (data.length / 4);
    
    if (avg > 200) return 'very bright';
    if (avg > 150) return 'bright';
    if (avg > 100) return 'moderate';
    if (avg > 50) return 'dark';
    return 'very dark';
}

function calculateAverageSaturation(imageData) {
    const data = imageData.data;
    let totalSaturation = 0;
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        
        if (max === 0) continue;
        
        const saturation = (max - min) / max;
        totalSaturation += saturation;
    }
    
    const avgSat = totalSaturation / (data.length / 4);
    
    if (avgSat > 0.5) return 'highly saturated';
    if (avgSat > 0.3) return 'saturated';
    if (avgSat > 0.15) return 'moderate';
    return 'low saturation';
}

function getColorNames(colors) {
    const colorNames = colors.map(rgb => {
        const [r, g, b] = rgb.split(',').map(Number);
        
        // Determine color name
        if (r > 200 && g > 200 && b > 200) return 'white';
        if (r < 50 && g < 50 && b < 50) return 'black';
        if (r > g && r > b) {
            if (r > 150 && g < 100) return 'red';
            if (r > 150 && g > 100 && g < 200) return 'orange';
            return 'warm tones';
        }
        if (g > r && g > b) {
            if (g > 150 && r < 100) return 'green';
            if (g > 150 && b < 100) return 'yellow-green';
            return 'natural green';
        }
        if (b > r && b > g) {
            if (b > 150 && r < 100) return 'blue';
            if (b > 150 && r > 100) return 'purple';
            return 'cool blue';
        }
        if (r > 150 && b > 150 && g < 100) return 'pink/magenta';
        if (r > 150 && g > 150 && b < 100) return 'yellow';
        
        return 'mixed tones';
    });
    
    return [...new Set(colorNames)].slice(0, 3);
}

// ========== PROMPT GENERATION ==========
async function generatePrompt() {
    if (!currentImage) {
        showToast('❌ Silakan upload gambar terlebih dahulu!', 'error');
        return;
    }
    
    const style = elements.styleSelect.value;
    const length = elements.promptLength.value;
    
    // Show loading
    elements.resultSection.style.display = 'block';
    elements.loadingIndicator.style.display = 'block';
    elements.resultContent.style.display = 'none';
    
    try {
        let prompt = '';
        
        // Try API first, fallback to offline
        if (CONFIG.API_KEY && CONFIG.API_KEY.startsWith('sk-')) {
            prompt = await generateWithAPI(style, length);
        } else {
            prompt = generateOfflinePrompt(style, length);
        }
        
        // Display result
        elements.loadingIndicator.style.display = 'none';
        elements.resultContent.style.display = 'block';
        elements.promptText.textContent = prompt;
        
        // Display image info
        displayImageInfo();
        
        // Save to history
        saveToHistory(prompt, style);
        
        showToast('✅ Prompt berhasil dibuat!', 'success');
        
    } catch (error) {
        console.error('Generation error:', error);
        
        // Fallback to offline
        const fallbackPrompt = generateOfflinePrompt(style, length);
        elements.loadingIndicator.style.display = 'none';
        elements.resultContent.style.display = 'block';
        elements.promptText.textContent = fallbackPrompt;
        displayImageInfo();
        saveToHistory(fallbackPrompt, style);
        
        showToast('⚠️ Menggunakan mode offline', 'warning');
    }
}

async function generateWithAPI(style, length) {
    const template = STYLE_TEMPLATES[style];
    
    // Prepare image data (resize for API)
    const img = new Image();
    await new Promise(resolve => {
        img.onload = resolve;
        img.src = currentImage;
    });
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const maxSize = 512;
    let width = img.width;
    let height = img.height;
    
    if (width > height) {
        if (width > maxSize) {
            height = height * (maxSize / width);
            width = maxSize;
        }
    } else {
        if (height > maxSize) {
            width = width * (maxSize / height);
            height = maxSize;
        }
    }
    
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    
    const imageForAPI = canvas.toDataURL('image/jpeg', 0.8);
    
    const lengthInstruction = {
        short: 'Keep the prompt concise, around 50 words.',
        medium: 'Provide a balanced description, around 100 words.',
        long: 'Give a very detailed description, around 200 words.'
    }[length];
    
    const response = await fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: template.system
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: `${template.prompt} ${lengthInstruction}`
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: imageForAPI
                            }
                        }
                    ]
                }
            ],
            max_tokens: 1500,
            temperature: 0.7
        })
    });
    
    if (!response.ok) {
        throw new Error('API request failed');
    }
    
    const data = await response.json();
    return data.choices[0].message.content.trim();
}

function generateOfflinePrompt(style, length) {
    const colors = getColorNames(imageAnalysis.colors);
    const brightness = imageAnalysis.brightness;
    const saturation = imageAnalysis.saturation;
    const aspectRatio = imageAnalysis.aspectRatio;
    
    const templates = {
        detailed: `A detailed image featuring ${colors.join(', ')} color tones with a ${brightness} and ${saturation} atmosphere. The composition has an aspect ratio of ${aspectRatio}. This image showcases a balanced mix of elements with professional framing and composition. The overall mood is visually appealing with well-distributed visual weight and harmonious color relationships.`,
        
        photography: `Professional photography shot with ${colors.join(', ')} color palette. ${brightness.charAt(0).toUpperCase() + brightness.slice(1)} lighting with ${saturation} characteristics. Shot at standard aspect ratio of ${aspectRatio}. The image demonstrates excellent composition with proper depth of field. High resolution capture with natural color rendition and professional-grade technical execution.`,
        
        anime: `Anime style illustration featuring vibrant ${colors.join(', ')} color tones. ${brightness} and ${saturation} visual atmosphere typical of modern anime artwork. The composition follows standard ${aspectRatio} aspect ratio with dynamic character positioning. Clean linework, expressive features, and characteristic anime color grading with professional shading techniques.`,
        
        oil: `Oil painting masterpiece featuring rich ${colors.join(', ')} tones. The artwork exhibits ${brightness} lighting with ${saturation} color saturation characteristic of classical oil techniques. Brushwork suggests professional artistic execution with textured impasto effects. The composition follows ${aspectRatio} proportion, displaying mastery of traditional oil painting methods and sophisticated color harmony.`,
        
        digital: `Digital artwork featuring ${colors.join(', ')} color scheme with ${brightness} atmosphere and ${saturation} visual quality. Created in professional digital art style with clean execution suitable for ${aspectRatio} aspect ratio displays. High-quality digital rendering with modern design principles and professional-grade visual output.`,
        
        sketch: `Artistic sketch featuring ${colors.join(', ')} tones with ${brightness} value range and ${saturation} characteristics. The drawing demonstrates confident linework and professional sketch technique. Composition follows ${aspectRatio} proportion with proper visual balance. Medium suitable for detailed artistic interpretation.`,
        
        '3d': `3D render featuring ${colors.join(', ')} color tones with ${brightness} lighting setup and ${saturation} material properties. Professional 3D scene composition at ${aspectRatio} aspect ratio. High-quality rendering with realistic material definition and proper lighting setup. Industry-standard 3D artwork suitable for visualization and presentation purposes.`,
        
        minimalist: `Minimalist design featuring essential ${colors[0]} tones with ${brightness} aesthetic and ${saturation} visual approach. Clean composition in ${aspectRatio} proportion. Simplistic yet effective design with strong negative space usage and modern minimalist principles.`,
        
        cinematic: `Cinematic scene featuring ${colors.join(', ')} color palette with ${brightness} lighting and ${saturation} atmospheric quality. Filmic composition at ${aspectRatio} aspect ratio. Professional cinematography with dramatic lighting, strong contrast, and movie-like visual storytelling approach.`
    };
    
    let prompt = templates[style] || templates.detailed;
    
    // Adjust length
    if (length === 'short') {
        prompt = prompt.split('.')[0] + '.';
    } else if (length === 'long') {
        prompt += ` Additional details: The image demonstrates professional quality with excellent composition. Colors are well-balanced and visually harmonious. The overall execution shows attention to detail and professional artistic sensibility. Perfect for high-quality AI image generation with consistent style and mood.`;
    }
    
    return prompt;
}

function displayImageInfo() {
    const colors = getColorNames(imageAnalysis.colors);
    
    elements.imageInfo.innerHTML = `
        <div class="info-item">
            <div class="label">📐 Dimensi</div>
            <div class="value">${imageAnalysis.width} × ${imageAnalysis.height}</div>
        </div>
        <div class="info-item">
            <div class="label">🎨 Warna Utama</div>
            <div class="value">${colors.join(', ')}</div>
        </div>
        <div class="info-item">
            <div class="label">💡 Kecerahan</div>
            <div class="value">${imageAnalysis.brightness}</div>
        </div>
        <div class="info-item">
            <div class="label">🌈 Saturasi</div>
            <div class="value">${imageAnalysis.saturation}</div>
        </div>
    `;
}

// ========== COPY FUNCTION ==========
function copyPrompt() {
    const prompt = elements.promptText.textContent;
    navigator.clipboard.writeText(prompt).then(() => {
        showToast('✅ Prompt disalin ke clipboard!', 'success');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = prompt;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('✅ Prompt disalin!', 'success');
    });
}

// ========== HISTORY MANAGEMENT ==========
function saveToHistory(prompt, style) {
    const history = getHistory();
    const newEntry = {
        id: Date.now(),
        prompt: prompt,
        style: style,
        timestamp: new Date().toLocaleString('id-ID'),
        preview: currentImage
    };
    
    history.unshift(newEntry);
    
    // Keep only last 20 entries
    if (history.length > 20) {
        history.pop();
    }
    
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(history));
    loadHistory();
}

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function loadHistory() {
    const history = getHistory();
    
    if (history.length === 0) {
        elements.historySection.style.display = 'none';
        return;
    }
    
    elements.historySection.style.display = 'block';
    elements.clearHistoryBtn.style.display = 'block';
    
    elements.historyList.innerHTML = history.map(item => `
        <div class="history-item" data-id="${item.id}" onclick="loadFromHistory(${item.id})">
            <div class="history-header">
                <span class="history-time">${item.timestamp}</span>
                <span class="history-style">${getStyleName(item.style)}</span>
            </div>
            <div class="history-prompt">${item.prompt}</div>
        </div>
    `).join('');
}

function loadFromHistory(id) {
    const history = getHistory();
    const item = history.find(h => h.id === id);
    
    if (item) {
        elements.promptText.textContent = item.prompt;
        elements.resultSection.style.display = 'block';
        elements.resultContent.style.display = 'block';
        elements.loadingIndicator.style.display = 'none';
        
        // Scroll to result
        elements.resultSection.scrollIntoView({ behavior: 'smooth' });
        showToast('📜 Prompt dimuat dari riwayat', 'success');
    }
}

function clearHistory() {
    if (confirm('Apakah Anda yakin ingin menghapus semua riwayat?')) {
        localStorage.removeItem(CONFIG.STORAGE_KEY);
        loadHistory();
        showToast('🗑️ Riwayat dihapus', 'success');
    }
}

function getStyleName(style) {
    const names = {
        detailed: '📝 Detailed',
        photography: '📸 Photo',
        anime: '🎌 Anime',
        oil: '🖼️ Oil',
        digital: '💻 Digital',
        sketch: '✏️ Sketch',
        '3d': '🎲 3D',
        minimalist: '⬜ Minimal',
        cinematic: '🎬 Cinematic'
    };
    return names[style] || style;
}

// ========== TOAST NOTIFICATIONS ==========
function showToast(message, type = 'info') {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// ========== GLOBAL FUNCTIONS ==========
window.loadFromHistory = loadFromHistory;

