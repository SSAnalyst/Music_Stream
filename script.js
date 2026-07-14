// Audio Player Application
class AudioPlayer {
    constructor() {
        this.audioPlayer = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumeValue = document.getElementById('volumeValue');
        this.progressSlider = document.getElementById('progressSlider');
        this.progress = document.getElementById('progress');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.trackTitle = document.getElementById('trackTitle');
        this.trackArtist = document.getElementById('trackArtist');
        this.albumArt = document.getElementById('albumArt');
        this.playlistEl = document.getElementById('playlist');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.fileInput = document.getElementById('fileInput');

        this.playlist = this.loadPlaylist();
        this.currentTrackIndex = 0;
        this.isPlaying = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderPlaylist();
        this.audioPlayer.volume = this.volumeSlider.value / 100;
    }

    setupEventListeners() {
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.prevBtn.addEventListener('click', () => this.prevTrack());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.progressSlider.addEventListener('input', (e) => this.seek(e.target.value));
        this.uploadBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        this.audioPlayer.addEventListener('timeupdate', () => this.updateProgress());
        this.audioPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audioPlayer.addEventListener('ended', () => this.nextTrack());
        this.audioPlayer.addEventListener('play', () => this.updatePlayButton());
        this.audioPlayer.addEventListener('pause', () => this.updatePlayButton());
    }

    togglePlay() {
        if (this.playlist.length === 0) {
            alert('Please add songs first');
            return;
        }

        if (this.audioPlayer.src === '') {
            this.loadTrack(this.currentTrackIndex);
        }

        if (this.isPlaying) {
            this.audioPlayer.pause();
        } else {
            this.audioPlayer.play();
        }
    }

    loadTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentTrackIndex = index;
        const track = this.playlist[index];
        
        this.audioPlayer.src = track.url;
        this.trackTitle.textContent = track.name;
        this.trackArtist.textContent = 'Audio Track';
        
        this.updatePlaylistUI();
        this.savePlaylist();
    }

    nextTrack() {
        this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        this.loadTrack(this.currentTrackIndex);
        if (this.isPlaying) {
            this.audioPlayer.play();
        }
    }

    prevTrack() {
        this.currentTrackIndex = (this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadTrack(this.currentTrackIndex);
        if (this.isPlaying) {
            this.audioPlayer.play();
        }
    }

    setVolume(value) {
        this.audioPlayer.volume = value / 100;
        this.volumeValue.textContent = value + '%';
    }

    seek(value) {
        const duration = this.audioPlayer.duration;
        this.audioPlayer.currentTime = (value / 100) * duration;
    }

    updateProgress() {
        const duration = this.audioPlayer.duration || 0;
        const currentTime = this.audioPlayer.currentTime;
        
        const percentage = duration ? (currentTime / duration) * 100 : 0;
        this.progress.style.width = percentage + '%';
        this.progressSlider.value = percentage;
        
        this.currentTimeEl.textContent = this.formatTime(currentTime);
    }

    updateDuration() {
        const duration = this.audioPlayer.duration || 0;
        this.durationEl.textContent = this.formatTime(duration);
        this.progressSlider.max = 100;
    }

    updatePlayButton() {
        this.isPlaying = !this.audioPlayer.paused;
        this.playBtn.textContent = this.isPlaying ? '⏸️ Pause' : '▶️ Play';
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    handleFileUpload(event) {
        const files = event.target.files;
        let addedCount = 0;

        Array.from(files).forEach(file => {
            if (file.type.startsWith('audio/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const track = {
                        name: file.name.replace(/\.[^.]+$/, ''),
                        url: e.target.result,
                        type: file.type
                    };
                    this.playlist.push(track);
                    addedCount++;

                    if (addedCount === files.length || Array.from(files).indexOf(file) === Array.from(files).length - 1) {
                        this.renderPlaylist();
                        this.savePlaylist();
                        alert(`Added ${addedCount} song(s) to your library`);
                    }
                };
                reader.readAsArrayBuffer(file);
            }
        });

        this.fileInput.value = '';
    }

    renderPlaylist() {
        this.playlistEl.innerHTML = '';
        
        if (this.playlist.length === 0) {
            this.playlistEl.innerHTML = '<p style="padding: 15px; color: #999; text-align: center;">No songs added yet</p>';
            return;
        }

        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
            }
            item.textContent = track.name;
            item.addEventListener('click', () => {
                this.loadTrack(index);
                this.audioPlayer.play();
            });
            this.playlistEl.appendChild(item);
        });
    }

    updatePlaylistUI() {
        const items = this.playlistEl.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    savePlaylist() {
        // Store playlist metadata (without the ArrayBuffer data for localStorage)
        const playlistData = this.playlist.map(track => ({
            name: track.name,
            type: track.type
        }));
        localStorage.setItem('audioPlaylist', JSON.stringify(playlistData));
        localStorage.setItem('currentTrackIndex', this.currentTrackIndex);
    }

    loadPlaylist() {
        const saved = localStorage.getItem('audioPlaylist');
        const savedIndex = localStorage.getItem('currentTrackIndex');
        
        if (saved) {
            try {
                this.currentTrackIndex = parseInt(savedIndex) || 0;
                // Return empty array since we can't restore the audio URLs from localStorage
                // Users will need to re-add songs on page reload
                return [];
            } catch (e) {
                return [];
            }
        }
        return [];
    }
}

// Initialize player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AudioPlayer();
});
