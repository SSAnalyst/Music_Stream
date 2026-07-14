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
        this.audioPlayer.addEventListener('error', (e) => this.handleAudioError(e));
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
            this.audioPlayer.play().catch(err => {
                console.error('Play error:', err);
                alert('Error playing audio. Please try another file.');
            });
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
        if (this.playlist.length === 0) return;
        this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        this.loadTrack(this.currentTrackIndex);
        if (this.isPlaying) {
            this.audioPlayer.play().catch(err => console.error('Play error:', err));
        }
    }

    prevTrack() {
        if (this.playlist.length === 0) return;
        this.currentTrackIndex = (this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadTrack(this.currentTrackIndex);
        if (this.isPlaying) {
            this.audioPlayer.play().catch(err => console.error('Play error:', err));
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
        let processedCount = 0;
        let successCount = 0;

        Array.from(files).forEach(file => {
            if (file.type.startsWith('audio/')) {
                const reader = new FileReader();
                
                reader.onload = (e) => {
                    try {
                        const track = {
                            name: file.name.replace(/\.[^.]+$/, ''),
                            url: e.target.result,  // Data URL
                            type: file.type
                        };
                        this.playlist.push(track);
                        successCount++;
                    } catch (error) {
                        console.error('Error loading file:', error);
                    }
                    
                    processedCount++;
                    
                    // After all files are processed
                    if (processedCount === Array.from(files).filter(f => f.type.startsWith('audio/')).length) {
                        this.renderPlaylist();
                        this.savePlaylist();
                        if (successCount > 0) {
                            alert(`✅ Added ${successCount} song(s) to your library!\n\nClick on a song or use Play button to start playing.`);
                        } else {
                            alert('❌ No valid audio files were added.');
                        }
                    }
                };
                
                reader.onerror = () => {
                    console.error('Error reading file:', file.name);
                    processedCount++;
                };
                
                // FIX: Use readAsDataURL instead of readAsArrayBuffer
                reader.readAsDataURL(file);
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
                this.audioPlayer.play().catch(err => {
                    console.error('Play error:', err);
                    alert('Error playing this track. Try another file.');
                });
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
        // Store playlist metadata (without the URL data for localStorage)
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
                // Data URLs are too large and can't persist across sessions
                // Users will need to re-add songs on page reload
                return [];
            } catch (e) {
                return [];
            }
        }
        return [];
    }

    handleAudioError(e) {
        console.error('Audio error:', e);
        const errorCode = this.audioPlayer.error?.code;
        let errorMsg = 'Unknown error';
        
        if (errorCode === 1) errorMsg = 'ABORTED - Playback aborted';
        else if (errorCode === 2) errorMsg = 'NETWORK - Network error';
        else if (errorCode === 3) errorMsg = 'DECODE - Decoding error';
        else if (errorCode === 4) errorMsg = 'SRC_NOT_SUPPORTED - Format not supported';
        
        console.error('Audio error:', errorMsg);
    }
}

// Initialize player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AudioPlayer();
});
