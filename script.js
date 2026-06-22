window.onload = function() {
    console.log("Mood Cloud Immersive System (Audio Unlock & Omnisensory Interaction Ultimate Edition) Activated...");
    
    //  1
    const enterScreen = document.getElementById('enterScreen');
    const shapes = document.querySelectorAll('.click-shape');
    const boxNumberDisplay = document.getElementById('boxNumber');
    const videoOverlay = document.getElementById('videoOverlay');
    const player = document.getElementById('player');
    const closeBtn = document.getElementById('closeBtn');

    let isVideoActive = false;
    let mobileActiveBoxId = null; 

    //  2
    const hoverAudio = new Audio('audio/hover.mp3'); 
    hoverAudio.volume = 0.06; 
    let fadeInterval = null; 
    let crossfadeInterval = null; 

    //  3
    if (enterScreen) {
        enterScreen.addEventListener('click', function() {
            hoverAudio.play().then(() => {
                hoverAudio.pause();
                hoverAudio.currentTime = 0;
            }).catch(err => console.log("Audio unlock failed:"));

            enterScreen.classList.add('hide');
            
            setTimeout(() => {
                enterScreen.style.display = 'none';
            }, 800);
        });
    }

    //4
    shapes.forEach(shape => {
        const boxId = shape.getAttribute('data-id');

        shape.addEventListener('mouseenter', function() {
            if (isVideoActive) return;
            boxNumberDisplay.innerText = `NO.${boxId}`;

            clearInterval(fadeInterval); 
            clearInterval(crossfadeInterval); 
            hoverAudio.volume = 0.06;    
            hoverAudio.currentTime = 0;  
            hoverAudio.play().catch(err => {});
        });

        shape.addEventListener('mouseleave', function() {
            if (isVideoActive) return;
            boxNumberDisplay.innerText = "NO.?";

            clearInterval(fadeInterval); 
            fadeInterval = setInterval(() => {
                if (hoverAudio.volume > 0.01) {
                    hoverAudio.volume -= 0.01; 
                } else {
                    clearInterval(fadeInterval);
                    hoverAudio.pause(); 
                }
            }, 20); 
        });

        shape.addEventListener('touchstart', function() {
            if (isVideoActive) return;
            this.classList.add('touch-active');
        }, { passive: true });

        shape.addEventListener('touchend', function() {
            const self = this;
            setTimeout(() => {
                self.classList.remove('touch-active');
            }, 100);
        }, { passive: true });

        shape.addEventListener('click', function(e) {
            e.stopPropagation(); 
            
            if (isVideoActive) return;

            const isMobileDevice = window.innerWidth <= 1024;

            if (isMobileDevice) {
                if (mobileActiveBoxId !== boxId) {
                    shapes.forEach(s => s.classList.remove('touch-active'));
                    mobileActiveBoxId = boxId;
                    boxNumberDisplay.innerText = `NO.${boxId}`;
                    
                    hoverAudio.volume = 0.05;
                    hoverAudio.currentTime = 0;
                    hoverAudio.play().catch(err => {});
                    
                    return; 
                }
            }

            clearInterval(fadeInterval);
            clearInterval(crossfadeInterval);
            crossfadeInterval = setInterval(() => {
                if (hoverAudio.volume > 0.025) {
                    hoverAudio.volume -= 0.005;
                } else {
                    hoverAudio.volume = 0.02; 
                    clearInterval(crossfadeInterval);
                }
            }, 50);

            const videoUrl = this.getAttribute('data-video');
            const posterUrl = this.getAttribute('data-poster'); 
            
            if (videoUrl && videoUrl.trim() !== "") {
                isVideoActive = true;
                boxNumberDisplay.innerText = `NO.${boxId}`; 

                if (posterUrl) {
                    player.poster = posterUrl;
                } else {
                    player.removeAttribute('poster');
                }

                player.src = videoUrl;
                player.loop = false; 
                player.volume = 1.0; 
                player.load(); 

                player.addEventListener('canplaythrough', function onCanPlay() {
                    videoOverlay.classList.add('active');
                    player.play().catch(err => {});
                    player.removeEventListener('canplaythrough', onCanPlay);
                }, { once: true });

            } else {
                console.log(`Box No.${boxId} has no video asset configured.`);
                isVideoActive = true;
                boxNumberDisplay.innerText = `NO.${boxId}`;
                player.removeAttribute('poster'); 
                videoOverlay.classList.add('active');
            }
        });
    });

    //  5
    closeBtn.addEventListener('click', closeVideoPopup);
    videoOverlay.addEventListener('click', closeVideoPopup);

    document.addEventListener('click', function() {
        if (!isVideoActive && mobileActiveBoxId !== null) {
            mobileActiveBoxId = null;
            boxNumberDisplay.innerText = "NO.?";
            shapes.forEach(s => s.classList.remove('touch-active'));
        }
    });

    function closeVideoPopup() {
        videoOverlay.classList.remove('active');
        
        clearInterval(crossfadeInterval);
        let videoVolume = player.volume;
        let hoverVolume = hoverAudio.volume;
        
        crossfadeInterval = setInterval(() => {
            if (videoVolume > 0.1) {
                videoVolume -= 0.1;
                player.volume = videoVolume;
            } else {
                player.volume = 0;
            }
            if (hoverVolume > 0.005) {
                hoverVolume -= 0.005;
                hoverAudio.volume = hoverVolume;
            } else {
                hoverAudio.volume = 0;
                hoverAudio.pause();
                clearInterval(crossfadeInterval);
            }
        }, 30);
        
        setTimeout(() => {
            isVideoActive = false;
            mobileActiveBoxId = null; 
            boxNumberDisplay.innerText = "NO.?";
            shapes.forEach(s => s.classList.remove('touch-active')); 
        }, 350); 
        
        setTimeout(() => {
            player.pause();
            player.src = "";
            player.removeAttribute('poster'); 
        }, 800);
    }
};