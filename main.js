// --- THREE.JS GALAXY ENGINE ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('three-container').appendChild(renderer.domElement);

// Parameters
const parameters = {
    count: 50000,
    size: 0.005,
    radius: 5,
    branches: 3,
    spin: 1,
    randomness: 0.2,
    randomnessPower: 3,
    insideColor: '#ff6030',
    outsideColor: '#1b3984'
};

let geometry = null;
let material = null;
let points = null;

const generateGalaxy = () => {
    if (points !== null) {
        geometry.dispose();
        material.dispose();
        scene.remove(points);
    }

    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);

    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;
        const radius = Math.random() * parameters.radius;
        const spinAngle = radius * parameters.spin;
        const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;

        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius / parameters.radius);

        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
        size: parameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    points = new THREE.Points(geometry, material);
    scene.add(points);
};

generateGalaxy();

// Stars Background
const starsGeometry = new THREE.BufferGeometry();
const starsCount = 5000;
const starsPositions = new Float32Array(starsCount * 3);
for (let i = 0; i < starsCount * 3; i++) {
    starsPositions[i] = (Math.random() - 0.5) * 20;
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
const starsMaterial = new THREE.PointsMaterial({ size: 0.015, color: '#ffffff', transparent: true, opacity: 0.8 });
const starfield = new THREE.Points(starsGeometry, starsMaterial);
scene.add(starfield);

// Black Hole (Accretion Disk)
const holeGeo = new THREE.TorusGeometry(0.5, 0.05, 16, 100);
const holeMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 1 });
const blackHole = new THREE.Mesh(holeGeo, holeMat);
scene.add(blackHole);

const accretionDiskGeo = new THREE.TorusGeometry(0.7, 0.2, 2, 100);
const accretionDiskMat = new THREE.MeshBasicMaterial({ 
    color: '#ff6030', 
    wireframe: true, 
    transparent: true, 
    opacity: 0.4,
    blending: THREE.AdditiveBlending 
});
const accretionDisk = new THREE.Mesh(accretionDiskGeo, accretionDiskMat);
accretionDisk.rotation.x = Math.PI / 2;
scene.add(accretionDisk);

// Comets
const comets = [];
const cometMaterial = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.8 });
const cometGeo = new THREE.SphereGeometry(0.02, 8, 8);

for (let i = 0; i < 5; i++) {
    const comet = new THREE.Mesh(cometGeo, cometMaterial);
    comet.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    comet.velocity = new THREE.Vector3((Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1);
    scene.add(comet);
    comets.push(comet);
}

camera.position.z = 8;
camera.position.y = 2;

// Mouse Interaction
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
    
    const cursorGlow = document.querySelector('.cursor-glow');
    if (cursorGlow) {
        cursorGlow.style.background = `radial-gradient(circle at ${e.clientX}px ${e.clientY}px, rgba(192, 132, 252, 0.08) 0%, transparent 60%)`;
    }
});

// Animation Loop
const clock = new THREE.Clock();

const animate = () => {
    const elapsedTime = clock.getElapsedTime();
    requestAnimationFrame(animate);
    
    points.rotation.y = elapsedTime * 0.05;
    starfield.rotation.y = elapsedTime * 0.01;
    
    accretionDisk.rotation.z = elapsedTime * 0.5;
    
    // Animate Comets
    comets.forEach(comet => {
        comet.position.add(comet.velocity);
        if (comet.position.length() > 10) {
            comet.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
        }
    });
    
    // Warp Effect on Scroll
    const scrollVelocity = Math.abs(window.scrollY - (this.lastScrollY || 0));
    this.lastScrollY = window.scrollY;
    
    starfield.scale.z = 1 + scrollVelocity * 0.05;
    starfield.position.z = scrollVelocity * 0.02;
    
    // Smooth camera follow mouse
    gsap.to(camera.position, {
        x: mouseX * 2,
        y: 2 + (-mouseY * 2),
        duration: 2,
        ease: "power2.out"
    });
    
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
};

animate();

// Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- GSAP ANIMATIONS ---
gsap.registerPlugin(ScrollTrigger);

// Hero Animations
const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

tl.from(".hero-content h1", { y: 100, opacity: 0, duration: 1.2 })
  .from(".hero-content p", { y: 50, opacity: 0, duration: 1 }, "-=0.8")
  .from(".badge", { scale: 0.8, opacity: 0, duration: 0.6 }, "-=1")
  .from(".hero-btns", { y: 30, opacity: 0, duration: 1 }, "-=0.6")
  .from(".hero-image", { scale: 0.8, opacity: 0, duration: 1.5, ease: "elastic.out(1, 0.5)" }, "-=1.2");

// Reveal on Scroll with GSAP
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach(el => {
    gsap.set(el, { opacity: 0, y: 60 }); // Set initial state
    
    gsap.to(el, {
        scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none none"
        },
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: "power3.out"
    });
});

// Magnetic Buttons
const magneticBtns = document.querySelectorAll('.btn');
magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const position = btn.getBoundingClientRect();
        const x = e.pageX - position.left - position.width / 2;
        const y = e.pageY - position.top - position.height / 2;
        
        gsap.to(btn, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: "power2.out"
        });
    });
    
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// Navigation effect
const nav = document.querySelector('.glass-nav');
ScrollTrigger.create({
    start: 'top -50',
    onUpdate: (self) => {
        if (self.direction === 1) {
            gsap.to(nav, { background: 'rgba(5, 5, 10, 0.95)', height: '70px', duration: 0.3 });
        } else {
            gsap.to(nav, { background: 'rgba(10, 10, 20, 0.4)', height: '80px', duration: 0.3 });
        }
    }
});

// Form Submission
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;
        
        btn.innerText = 'Sending...';
        btn.disabled = true;
        
        setTimeout(() => {
            btn.innerText = 'Message Sent!';
            btn.style.background = '#22c55e';
            contactForm.reset();
            
            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
                btn.style.background = '';
            }, 3000);
        }, 1500);
    });
}



