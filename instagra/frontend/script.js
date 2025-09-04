// Theme toggle
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

themeToggle.addEventListener('click', () => {
    html.classList.toggle('dark');
    localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
});

// Load theme
if (localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    html.classList.add('dark');
}

// API base URL (adjust for production)
const API_BASE = 'http://localhost:8001';

const urlInput = document.getElementById('url-input');
const pasteBtn = document.getElementById('paste-btn');
const clearBtn = document.getElementById('clear-btn');
const scrapeBtn = document.getElementById('scrape-btn');
const progress = document.getElementById('progress');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const results = document.getElementById('results');
const postInfo = document.getElementById('post-info');
const mediaPreview = document.getElementById('media-preview');
const historyList = document.getElementById('history-list');

// Paste button functionality
pasteBtn.addEventListener('click', async () => {
    try {
        const text = await navigator.clipboard.readText();
        urlInput.value = text;
        urlInput.focus();
        // Add a brief visual feedback
        pasteBtn.classList.add('text-green-500');
        setTimeout(() => {
            pasteBtn.classList.remove('text-green-500');
        }, 500);
    } catch (error) {
        alert('Unable to paste from clipboard. Please paste manually.');
    }
});

// Clear button functionality
clearBtn.addEventListener('click', () => {
    urlInput.value = '';
    urlInput.focus();
    // Add a brief visual feedback
    clearBtn.classList.add('text-red-500');
    setTimeout(() => {
        clearBtn.classList.remove('text-red-500');
    }, 500);
});

scrapeBtn.addEventListener('click', async () => {
    const url = urlInput.value.trim();
    if (!url) {
        alert('Please enter a URL');
        return;
    }

    // Show progress
    progress.classList.remove('hidden');
    progressBar.style.width = '0%';
    progressText.textContent = 'Analyzing your Instagram URL...';
    scrapeBtn.disabled = true;

    // Simulate progress during scraping
    let progressValue = 0;
    const progressInterval = setInterval(() => {
        progressValue += Math.random() * 15;
        if (progressValue > 85) progressValue = 85; // Leave room for final processing
        progressBar.style.width = `${progressValue}%`;

        // Update status messages based on progress
        if (progressValue < 25) {
            progressText.textContent = 'Analyzing your Instagram URL...';
        } else if (progressValue < 50) {
            progressText.textContent = 'Connecting to Instagram servers...';
        } else if (progressValue < 75) {
            progressText.textContent = 'Extracting media content...';
        } else {
            progressText.textContent = 'Processing media files...';
        }
    }, 200);

    try {
        const response = await fetch(`${API_BASE}/api/scrape`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to scrape');
        }

        const data = await response.json();

        // Complete progress
        clearInterval(progressInterval);
        progressBar.style.width = '100%';
        progressText.textContent = 'Content ready for download!';

        // Show results after a brief delay
        setTimeout(() => {
            displayResults(data.post);
            addToHistory(url, data.post);
            results.classList.remove('hidden');
            progress.classList.add('hidden');
        }, 500);

    } catch (error) {
        clearInterval(progressInterval);
        progressText.textContent = 'Error occurred during scraping';
        progressBar.style.width = '0%';
        progressBar.classList.add('bg-red-500');
        alert(`Error: ${error.message}`);

        setTimeout(() => {
            progress.classList.add('hidden');
            progressBar.classList.remove('bg-red-500');
        }, 2000);
    } finally {
        scrapeBtn.disabled = false;
    }
});

function displayResults(post) {
    // Post info
    postInfo.innerHTML = `
        <div class="flex items-center mb-2">
            <img src="${post.profile_pic ? `${API_BASE}/proxy-image?image_url=${encodeURIComponent(post.profile_pic)}` : ''}" alt="Profile" class="w-10 h-10 rounded-full mr-3">
            <div>
                <p class="font-semibold">${post.username}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">${post.date ? new Date(post.date).toLocaleDateString() : ''}</p>
            </div>
        </div>
        <p class="mb-2">${post.caption || ''}</p>
        <button onclick="copyToClipboard('${post.caption || ''}')" class="text-blue-500 hover:text-blue-600 text-sm">Copy Caption</button>
    `;

    // Media preview
    mediaPreview.innerHTML = '';
    post.items.forEach((item, index) => {
        const mediaDiv = document.createElement('div');
        mediaDiv.className = 'bg-gray-100 dark:bg-gray-700 rounded-lg p-4 shadow-lg';

        if (item.type === 'video') {
            mediaDiv.innerHTML = `
                <div class="relative mb-3">
                    <video controls class="w-full rounded-lg shadow-md" poster="${API_BASE}/proxy-image?image_url=${encodeURIComponent(item.thumbnail)}" preload="metadata">
                        <source src="${item.url}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                    <div class="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
                        <span class="flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path>
                            </svg>
                            Video Preview
                        </span>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="downloadMedia('${urlInput.value}', ${index})" class="flex-1 relative overflow-hidden bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 hover:from-green-600 hover:via-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl group">
                        <div class="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span class="relative flex items-center justify-center">
                            <svg class="w-5 h-5 mr-2 animate-pulse group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <span class="group-hover:tracking-wide transition-all duration-300">Download Video</span>
                        </span>
                        <div class="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </button>
                </div>
            `;
        } else {
            mediaDiv.innerHTML = `
                <div class="relative mb-3">
                    <img src="${API_BASE}/proxy-image?image_url=${encodeURIComponent(item.url)}" alt="Media" class="w-full rounded-lg shadow-md" onerror="this.src='${API_BASE}/proxy-image?image_url=${encodeURIComponent(item.thumbnail)}'" loading="lazy">
                    <div class="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm backdrop-blur-sm">
                        <span class="flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path>
                            </svg>
                            Image Preview
                        </span>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="downloadMedia('${urlInput.value}', ${index})" class="flex-1 relative overflow-hidden bg-gradient-to-r from-blue-500 via-blue-600 to-purple-600 hover:from-blue-600 hover:via-blue-700 hover:to-purple-700 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl group">
                        <div class="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span class="relative flex items-center justify-center">
                            <svg class="w-5 h-5 mr-2 animate-pulse group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            <span class="group-hover:tracking-wide transition-all duration-300">Download Image</span>
                        </span>
                        <div class="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </button>
                </div>
            `;
        }

        mediaPreview.appendChild(mediaDiv);
    });
}

function downloadMedia(url, index) {
    // Create AI-style loading modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div class="text-center">
                <!-- AI Loading Animation -->
                <div class="relative mb-6">
                    <div class="w-20 h-20 mx-auto relative">
                        <!-- Outer rotating ring -->
                        <div class="absolute inset-0 rounded-full border-4 border-purple-200 dark:border-purple-800"></div>
                        <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-500 animate-spin"></div>

                        <!-- Inner pulsing circle -->
                        <div class="absolute inset-3 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 animate-pulse"></div>

                        <!-- Center dot -->
                        <div class="absolute inset-0 flex items-center justify-center">
                            <div class="w-3 h-3 bg-white rounded-full animate-ping"></div>
                        </div>
                    </div>
                </div>

                <!-- Loading Text -->
                <h3 class="text-xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    AI Processing
                </h3>
                <p class="text-gray-600 dark:text-gray-300 mb-4 text-sm" id="status-text">
                    Preparing your download...
                </p>

                <!-- Progress Bar -->
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4 overflow-hidden">
                    <div class="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-1000" id="progress-bar" style="width: 10%"></div>
                </div>

                <!-- Status Messages -->
                <div class="text-xs text-gray-500 dark:text-gray-400 space-y-1" id="status-messages">
                    <div class="flex items-center justify-center space-x-2">
                        <div class="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style="animation-delay: 0s"></div>
                        <span>Analyzing content</span>
                    </div>
                    <div class="flex items-center justify-center space-x-2">
                        <div class="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                        <span>Optimizing quality</span>
                    </div>
                    <div class="flex items-center justify-center space-x-2">
                        <div class="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style="animation-delay: 0.4s"></div>
                        <span>Starting download</span>
                    </div>
                </div>

                <!-- Manual Close Button -->
                <button onclick="this.closest('.fixed').remove()" class="mt-4 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    Click here to close
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const statusText = modal.querySelector('#status-text');
    const progressBar = modal.querySelector('#progress-bar');
    const statusMessages = modal.querySelector('#status-messages');

    // Start download
    const downloadUrl = `${API_BASE}/api/download?url=${encodeURIComponent(url)}&index=${index}`;

    // Create a temporary link element and trigger download
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = ''; // Let the server set the filename
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Simulate realistic download progress
    let progress = 10;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 8;
        if (progress > 95) progress = 95;
        progressBar.style.width = `${progress}%`;
    }, 300);

    // Update status messages with realistic timing
    const statusUpdates = [
        { delay: 800, text: 'Analyzing media content...', messages: ['✅ Content analyzed', '🔄 Optimizing quality', '⏳ Starting download'] },
        { delay: 2000, text: 'Optimizing video quality...', messages: ['✅ Content analyzed', '✅ Quality optimized', '🔄 Downloading file'] },
        { delay: 3500, text: 'Downloading to your device...', messages: ['✅ Content analyzed', '✅ Quality optimized', '📥 Download in progress'] },
        { delay: 5500, text: 'Download completed successfully!', messages: ['✅ Content analyzed', '✅ Quality optimized', '✅ Download complete'] }
    ];

    statusUpdates.forEach(update => {
        setTimeout(() => {
            statusText.textContent = update.text;
            if (update.text.includes('completed')) {
                statusText.classList.add('text-green-600', 'dark:text-green-400');
                clearInterval(progressInterval);
                progressBar.style.width = '100%';
                progressBar.classList.add('bg-green-500');
            }
            statusMessages.innerHTML = update.messages.map(msg => `
                <div class="flex items-center justify-center space-x-2">
                    <span>${msg}</span>
                </div>
            `).join('');
        }, update.delay);
    });

    // Auto-close after download completion
    setTimeout(() => {
        modal.remove();
    }, 7000);
}

function openImageModal(imageUrl, thumbnailUrl) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="relative max-w-4xl max-h-screen p-4">
            <img src="${imageUrl}" alt="Full size image" class="max-w-full max-h-full object-contain rounded-lg shadow-2xl" onerror="this.src='${thumbnailUrl}'">
            <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 bg-black bg-opacity-70 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-opacity-90 transition-all">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
            <div class="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-2 rounded-lg text-sm">
                <span class="flex items-center">
                    <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path>
                    </svg>
                    Image Preview - Click outside to close
                </span>
            </div>
        </div>
    `;

    // Close modal when clicking outside the image
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    document.body.appendChild(modal);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Caption copied to clipboard');
    });
}

function addToHistory(url, post) {
    const history = JSON.parse(localStorage.getItem('downloadHistory') || '[]');
    const entry = {
        url,
        username: post.username,
        thumbnail: post.items[0]?.thumbnail ? `${API_BASE}/proxy-image?image_url=${encodeURIComponent(post.items[0].thumbnail)}` : '',
        date: new Date().toISOString()
    };
    history.unshift(entry);
    if (history.length > 10) history.pop(); // Keep last 10
    localStorage.setItem('downloadHistory', JSON.stringify(history));
    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('downloadHistory') || '[]');
    historyList.innerHTML = '';
    history.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'flex items-center p-2 bg-gray-50 dark:bg-gray-700 rounded-lg';
        item.innerHTML = `
            <img src="${entry.thumbnail || ''}" alt="Thumbnail" class="w-10 h-10 rounded mr-3" onerror="this.style.display='none'">
            <div class="flex-1">
                <p class="font-medium">${entry.username}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">${entry.url}</p>
            </div>
            <button onclick="urlInput.value='${entry.url}'; scrapeBtn.click()" class="text-blue-500 hover:text-blue-600 text-sm">
                Load
            </button>
        `;
        historyList.appendChild(item);
    });
}

// Load history on page load
loadHistory();