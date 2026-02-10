// Configuración de Three.js
let scene, camera, renderer;
let paella, pokemonElements = [];
let rotationSpeed = 0.02;
let cameraZoom = 3;
let initialCameraPosition = { x: 0, y: 3, z: 3 };

// Inicializar la escena
function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 50, 100);

    // Camera
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(initialCameraPosition.x, initialCameraPosition.y, initialCameraPosition.z);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    scene.add(directionalLight);

    // Point light para más dramatismo
    const pointLight = new THREE.PointLight(0xffaa00, 0.5, 30);
    pointLight.position.set(-5, 8, -5);
    scene.add(pointLight);

    // Crear la paella
    createPaella();

    // Crear los elementos Pokémon
    createPokemonElements();

    // Crear piso
    createFloor();

    // Event listeners
    document.getElementById('rotationSpeed').addEventListener('change', (e) => {
        rotationSpeed = parseFloat(e.target.value) * 0.01;
    });

    document.getElementById('zoom').addEventListener('change', (e) => {
        cameraZoom = parseFloat(e.target.value);
        updateCameraZoom();
    });

    document.getElementById('resetBtn').addEventListener('click', resetView);

    // Resize handling
    window.addEventListener('resize', onWindowResize);

    // Iniciar animación
    animate();
}

// Crear la paella (plato grande)
function createPaella() {
    // Cilindro para el plato
    const plateGeometry = new THREE.CylinderGeometry(3, 2.5, 0.3, 32);
    const plateMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4a574,
        metalness: 0.7,
        roughness: 0.3
    });
    const plate = new THREE.Mesh(plateGeometry, plateMaterial);
    plate.position.y = -0.2;
    plate.castShadow = true;
    plate.receiveShadow = true;
    scene.add(plate);

    // Borde de la paella
    const rimGeometry = new THREE.TorusGeometry(2.8, 0.15, 8, 100);
    const rimMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b6f47,
        metalness: 0.8,
        roughness: 0.2
    });
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.position.y = 0.1;
    rim.castShadow = true;
    rim.receiveShadow = true;
    scene.add(rim);

    // Contenido de arroz (interior)
    const riceGeometry = new THREE.CylinderGeometry(2.7, 2.4, 0.15, 32);
    const riceMaterial = new THREE.MeshStandardMaterial({
        color: 0xf4d03f,
        metalness: 0.2,
        roughness: 0.8
    });
    const rice = new THREE.Mesh(riceGeometry, riceMaterial);
    rice.position.y = 0;
    rice.castShadow = true;
    rice.receiveShadow = true;
    scene.add(rice);

    // Contenedor para la paella
    paella = new THREE.Group();
    paella.add(plate);
    paella.add(rim);
    paella.add(rice);
}

// Crear elementos Pokémon como esferas coloreadas
function createPokemonElements() {
    const pokemonData = [
        { name: 'Pikachu', color: 0xffdd00, position: { x: 1.5, y: 0.3, z: 0.8 } },
        { name: 'Squirtle', color: 0x0099ff, position: { x: -1.2, y: 0.3, z: 1.2 } },
        { name: 'Charmander', color: 0xff6600, position: { x: 0.2, y: 0.3, z: -1.5 } },
        { name: 'Bulbasaur', color: 0x00aa33, position: { x: -1.8, y: 0.3, z: -0.5 } },
        { name: 'Haunter', color: 0xaa00ff, position: { x: 1.2, y: 0.3, z: -1.0 } },
        { name: 'Snorlax', color: 0x6644aa, position: { x: -0.8, y: 0.3, z: 1.5 } }
    ];

    pokemonData.forEach((pokemon) => {
        // Esfera principal
        const geometry = new THREE.SphereGeometry(0.25, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: pokemon.color,
            metalness: 0.3,
            roughness: 0.6,
            emissive: pokemon.color,
            emissiveIntensity: 0.2
        });
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(pokemon.position.x, pokemon.position.y, pokemon.position.z);
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        
        // Crear grupo para rotación individual
        const group = new THREE.Group();
        group.add(sphere);
        group.userData.rotationSpeed = (Math.random() - 0.5) * 0.05;
        group.userData.bobAmount = Math.random() * 0.3 + 0.1;
        group.userData.bobSpeed = Math.random() * 0.02 + 0.01;
        group.userData.initialY = pokemon.position.y;
        group.userData.time = Math.random() * Math.PI * 2;
        
        scene.add(group);
        pokemonElements.push(group);

        // Añadir pequeñas decoraciones
        const decorGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        const decorMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.8,
            roughness: 0.2
        });
        const decor = new THREE.Mesh(decorGeometry, decorMaterial);
        decor.position.set(0.3, 0.2, 0);
        decor.castShadow = true;
        sphere.add(decor);
    });
}

// Crear piso
function createFloor() {
    const floorGeometry = new THREE.PlaneGeometry(15, 15);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x90ee90,
        roughness: 0.8,
        metalness: 0
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3;
    floor.receiveShadow = true;
    scene.add(floor);
}

// Actualizar zoom de la cámara
function updateCameraZoom() {
    const distance = cameraZoom;
    camera.position.x = initialCameraPosition.x + (distance - 3) * 0.5;
    camera.position.y = initialCameraPosition.y + (distance - 3) * 0.3;
    camera.position.z = initialCameraPosition.z + (distance - 3) * 0.5;
    camera.lookAt(0, 0, 0);
}

// Resetear vista
function resetView() {
    camera.position.set(initialCameraPosition.x, initialCameraPosition.y, initialCameraPosition.z);
    camera.lookAt(0, 0, 0);
    document.getElementById('rotationSpeed').value = 2;
    document.getElementById('zoom').value = 3;
    rotationSpeed = 0.02;
}

// Manejo de redimensionamiento
function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// Función de animación
function animate() {
    requestAnimationFrame(animate);

    // Rotar la paella
    paella.rotation.y += rotationSpeed;

    // Animar elementos Pokémon
    pokemonElements.forEach((group) => {
        // Rotación propia
        group.children[0].rotation.x += group.userData.rotationSpeed;
        group.children[0].rotation.z += group.userData.rotationSpeed * 0.7;

        // Efecto de flotación (bob)
        group.userData.time += group.userData.bobSpeed;
        const bobOffset = Math.sin(group.userData.time) * group.userData.bobAmount;
        group.position.y = group.userData.initialY + bobOffset;
    });

    renderer.render(scene, camera);
}

// Iniciar cuando se carga la página
window.addEventListener('load', init);
