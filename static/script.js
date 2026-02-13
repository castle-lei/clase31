// Configuración de Three.js - BATALLA PIKACHU CON GRÁFICOS MEJORADOS
let scene, camera, renderer;
let playerPokemon, enemyPokemon;
let particles = [];
let sky;

let battleState = {
    playerHP: 150,
    playerMaxHP: 150,
    enemyHP: 120,
    enemyMaxHP: 120,
    playerTurn: true,
    battleActive: true,
    defending: false
};

const playerPkm = { name: 'Pikachu', color: 0xffdd00, type: 'Electric' };
const enemyPokemonList = [
    { name: 'Charizard', color: 0xff6600, type: 'Fire', hp: 120 },
    { name: 'Blastoise', color: 0x0099ff, type: 'Water', hp: 125 },
    { name: 'Venusaur', color: 0x00aa33, type: 'Grass', hp: 115 },
    { name: 'Lapras', color: 0x4169e1, type: 'Water', hp: 130 },
    { name: 'Dragonite', color: 0xff7f50, type: 'Dragon', hp: 135 },
    { name: 'Gengar', color: 0x663399, type: 'Ghost', hp: 110 }
];

const attacks = {
    'Rayo': { damage: 30, effectType: 'lightning', color: 0xffeb3b },
    'Ataque Rápido': { damage: 15, effectType: 'wind', color: 0xff9800 },
    'Impactrueno': { damage: 40, effectType: 'thunder', color: 0xff5722 },
    'Defensa': { damage: 0, defense: true, effectType: 'shield', color: 0x4caf50 }
};

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 30, 100);

    // Camera
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0.5, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    container.appendChild(renderer.domElement);

    // Iluminación avanzada
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight.position.set(8, 12, 8);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.far = 50;
    scene.add(directionalLight);

    const fillLight = new THREE.DirectionalLight(0x8899ff, 0.4);
    fillLight.position.set(-8, 5, -8);
    scene.add(fillLight);

    // Luces de escena
    const spotLight1 = new THREE.SpotLight(0xffd700, 0.8, 30, Math.PI / 3, 0.5, 2);
    spotLight1.position.set(-8, 8, -3);
    spotLight1.castShadow = true;
    scene.add(spotLight1);

    const spotLight2 = new THREE.SpotLight(0xffd700, 0.8, 30, Math.PI / 3, 0.5, 2);
    spotLight2.position.set(8, 8, -3);
    spotLight2.castShadow = true;
    scene.add(spotLight2);

    // Crear arena
    createBattleArena();
    
    // Crear Pokémon
    const enemyPkm = enemyPokemonList[Math.floor(Math.random() * enemyPokemonList.length)];
    playerPokemon = createPikachuModel(-2.5);
    enemyPokemon = createEnemyPokemonModel(enemyPkm, 2.5);
    
    document.getElementById('playerName').textContent = playerPkm.name;
    document.getElementById('enemyName').textContent = enemyPkm.name;
    battleState.enemyMaxHP = enemyPkm.hp;
    battleState.enemyHP = enemyPkm.hp;
    updateEnemyHP();

    // Event listeners  
    document.querySelectorAll('.attack-btn').forEach(btn => {
        btn.addEventListener('click', (e) => handleAttack(e.target.getAttribute('data-attack')));
    });

    document.getElementById('resetBtn').addEventListener('click', () => location.reload());
    window.addEventListener('resize', onWindowResize);

    animate();
}

function createBattleArena() {
    // Piso
    const groundGeometry = new THREE.PlaneGeometry(20, 12);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x90EE90, roughness: 0.7, metalness: 0 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Pared
    const wallGeometry = new THREE.BoxGeometry(20, 8, 0.5);
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6 });
    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    wall.position.set(0, 2, -5);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    // Estadio
    const stadiumGeometry = new THREE.CylinderGeometry(12, 12, 0.3, 64);
    const stadiumMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8 });
    const stadium = new THREE.Mesh(stadiumGeometry, stadiumMaterial);
    stadium.position.y = -1.6;
    stadium.receiveShadow = true;
    scene.add(stadium);

    // Brillo en arena
    for (let i = 0; i < 30; i++) {
        const glitter = new THREE.Mesh(
            new THREE.SphereGeometry(0.02 + Math.random() * 0.02, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 })
        );
        glitter.position.set((Math.random() - 0.5) * 15, -1.4, (Math.random() - 0.5) * 10);
        glitter.userData.type = 'glitter';
        glitter.userData.birthTime = Date.now();
        glitter.userData.period = 2000 + Math.random() * 1000;
        scene.add(glitter);
        particles.push(glitter);
    }
}

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 30, 100);

    // Camera
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0.5, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting mejorada
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight.position.set(8, 12, 8);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.far = 50;
    scene.add(directionalLight);

    // Luz de relleno
    const fillLight = new THREE.DirectionalLight(0x8899ff, 0.4);
    fillLight.position.set(-8, 5, -8);
    scene.add(fillLight);

    // Crear arena de batalla
    createBattleArena();
    
    const enemyPkm = enemyPokemonList[Math.floor(Math.random() * enemyPokemonList.length)];
    
    playerPokemon = createPikachuModel(-2.5);
    enemyPokemon = createEnemyPokemonModel(enemyPkm, 2.5);
    
    document.getElementById('playerName').textContent = playerPkm.name;
    document.getElementById('enemyName').textContent = enemyPkm.name;
    battleState.enemyMaxHP = enemyPkm.hp;
    battleState.enemyHP = enemyPkm.hp;
    updateEnemyHP();

    // Even con patrón
    const groundGeometry = new THREE.PlaneGeometry(20, 12);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x90EE90,
        roughness: 0.7,
        metalness: 0
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Pared de ikachuModel(xPos) {
    const group = new THREE.Group();

    // Cuerpo principal (más redondeado)
    const bodyGeometry2 = new THREE.SphereGeometry(0.52, 32, 32);
    const pikachuMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFD700,
        metalness: 0.1,
        roughness: 0.4,
        emissive: 0xFFD700,
        emissiveIntensity: 0.08
    });
    const body = new THREE.Mesh(bodyGeometry2, pikachuMaterial);
    body.scale.set(1, 1.3, 0.9);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Cabeza más definida
    const headGeometry = new THREE.SphereGeometry(0.35, 32, 32);
    const head = new THREE.Mesh(headGeometry, pikachuMaterial);
    head.position.set(0, 0.75, 0);
    head.castShadow = true;
    head.receiveShadow = true;
    group.add(head);

    // Orejas puntiagudas (conos)
    const earGeometry = new THREE.ConeGeometry(0.15, 0.5, 16);
    const leftEar = new THREE.Mesh(earGeometry, pikachuMaterial);
    leftEar.position.set(-0.25, 1.15, 0);
    leftEar.rotation.z = 0.3;
    leftEar.castShadow = true;
    group.add(leftEar);

    const rightEar = new THREE.Mesh(earGeometry, pikachuMaterial);
    rightEar.position.set(0.25, 1.15, 0);
    rightEar.rotation.z = -0.3;
    rightEar.castShadow = true;
    group.add(rightEar);

    // Puntas de orejas en negro
    const earTipGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const blackMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftEarTip = new THREE.Mesh(earTipGeometry, blackMaterial);
    leftEarTip.position.set(-0.25, 1.5, 0);
    group.add(leftEarTip);

    const rightEarTip = new THREE.Mesh(earTipGeometry, blackMaterial);
    rightEarTip.position.set(0.25, 1.5, 0);
    group.add(rightEarTip);

    // Ojos grandes y expresivos
    const eyeGeometry = new THREE.SphereGeometry(0.12, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0x222222,
        emissiveIntensity: 0.5
    });
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.2, 0.9, 0.35);
    battleState.defending = attack.defense || false;

    // Animación de ataque
    animateAttack(playerPokemon, true, attack);

    setTimeout(() => {
        let damage = attack.damage;
        if (!attack.defense) {
            // Daño al enemigo
            battleState.enemyHP = Math.max(0, battleState.enemyHP - damage);
            updateEnemyHP();
            createDamageText(enemyPokemon.position, damage);
            updateBattleMessage(`⚡ ¡Pikachu usó ${attackName}! Causó ${damage} de daño.`);
        } else {
            updateBattleMessage(`🛡️ ¡Pikachu se preparó para defenderse!`);
        }

        if (battleState.enemyHP <= 0) {
            updateBattleMessage('🎉 ¡GANASTE LA BATALLA!');
            battleState.battleActive = false;
            disableAttacks();
            return;
        }

        setTimeout(() => {
            // IA del enemigo
            const enemyAttackKeys = Object.keys(attacks);
            const enemyAttack = enemyAttackKeys[Math.floor(Math.random() * enemyAttackKeys.length)];
            const enemyAtackData = attacks[enemyAttack];
            const enemyDefending = enemyAtackData.defense || false;

            animateAttack(enemyPokemon, false, enemyAtackData);

            setTimeout(() => {
                let enemyDamage = enemyAtackData.damage;
                
                // Si el jugador estaba defendiéndose, reduce el daño
                if (battleState.defending) {
                    enemyDamage = Math.floor(enemyDamage * 0.5);
                    battleState.defending = false;
                }

                if (!enemyAtackData.defense) {
                    battleState.playerHP = Math.max(0, battleState.playerHP - enemyDamage);
                    updatePlayerHP();
                    createDamageText(playerPokemon.position, enemyDamage);
                    updateBattleMessage(`🔥 ¡El ${document.getElementById('enemyName').textContent} usó ${enemyAttack}! Causó ${enemyDamage} de daño.`);
                } else {
                    updateBattleMessage(`🛡️ ¡El ${document.getElementById('enemyName').textContent} se preparó para defenderse!`);
                }

                if (battleState.playerHP <= 0) {
                    updateBattleMessage('💔 ¡PERDISTE LA BATALLA!');
                    battleState.battleAc, attack) {
    const direction = isPlayer ? 1 : -1;
    const originalX = pokemon.userData.originalX;
    const originalY = pokemon.userData.originalY;
    const originalZ = pokemon.userData.originalZ;

    // Rotación y movimiento más dinámico
    let progress = 0;
    const startAttack = () => {
        progress += 0.15;
        const sin = Math.sin(progress);
        const cos = Math.cos(progress * 1.5);

        // Movimiento hacia adelante y atrás
        pokemon.position.x = originalX + direction * sin * 1.2;
        pokemon.position.y = originalY + Math.abs(sin) * 0.6;
        pokemon.position.z = originalZ + Math.abs(sin) * 0.3;

        // Rotación física
        pokemon.rotation.z = direction * sin * 0.3;

        if (progress < Math.PI) {
            requestAnimationFrame(startAttack);
        } else {
            pokemon.position.set(originalX, originalY, originalZ);
            pokemon.rotation.z = 0;
        }
    };
    startAttack();
}

function createDamageText(position, damage) {
    // Crear canvas para el texto de daño
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(damage.toString(), 32, 32);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.position.copy(position);
    mesh.position.y += 1.5;
    scene.add(mesh);

    // Animación de desvanecimiento
    let time = 0;
    const animate = () => {
        time += 0.05;
        mesh.position.y += 0.05;
        mesh.material.opacity = 1 - (time / 2);

        if (time < 2) {
            requerealista y rotación sutil de los pokémon
    const time = Date.now() * 0.001;
    
    if (playerPokemon) {
        playerPokemon.position.y = Math.sin(time * 1.5) * 0.15;
        playerPokemon.rotation.y = Math.sin(time * 0.5) * 0.1;
    }

    if (enemyPokemon) {
        enemyPokemon.position.y = Math.sin(time * 1.5 + 1) * 0.15;
        enemyPokemon.rotation.y = Math.sin(time * 0.5) * 0.1 + Math.PI;
    }up.userData.originalZ = 0;
    group.userData.pokemon = playerPkm;

    scene.add(group);
    return group;
}

function createEnemyPokemonModel(pkm, xPos) {
    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
        color: pkm.color,
        metalness: 0.2,
        roughness: 0.5,
        emissive: pkm.color,
        emissiveIntensity: 0.1
    });

    // Cuerpo
    const bodyGeometry = new THREE.SphereGeometry(0.6, 32, 32);
    const body = new THREE.Mesh(bodyGeometry, material);
    body.scale.set(1.1, 1.2, 0.9);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Cabeza
    const headGeometry = new THREE.SphereGeometry(0.38, 32, 32);
    const head = new THREE.Mesh(headGeometry, material);
    head.position.y = 0.8;
    head.castShadow = true;
    head.receiveShadow = true;
    group.add(head);

    // Ojos
    const eyeGeometry = new THREE.SphereGeometry(0.12, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0x222222
    });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.2, 0.95, 0.38);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.2, 0.95, 0.38);
    group.add(rightEye);

    // Brillo
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff }));
    shine.position.set(-0.1, 1, 0.48);
    group.add(shine);

    const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff }));
    shine2.position.set(0.3, 1, 0.48);
    group.add(shine2);

    // Patas
    const legGeometry = new THREE.CapsuleGeometry(0.15, 0.4, 4, 4);
    const leg1 = new THREE.Mesh(legGeometry, material);
    leg1.position.set(-0.25, -0.6, 0);
    group.add(leg1);

    const leg2 = new THREE.Mesh(legGeometry, material);
    leg2.position.set(0.25, -0.6, 0);
    group.add(leg2);

    group.position.x = xPos;
    group.userData.isAttacking = false;
    group.userData.originalX = xPos;
    group.userData.originalY = 0;
    group.userData.originalZ = 0
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.originalY = 0;
    group.add(body);

    // Cabeza
    const headGeometry = new THREE.SphereGeometry(0.35, 32, 32);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.y = 0.7;
    head.castShadow = true;
    head.receiveShadow = true;
    head.userData.originalY = 0.7;
    group.add(head);

    // Ojos
    const eyeGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 0.8
    });
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.15, 0.85, 0.3);
    leftEye.scale.set(0.7, 0.7, 0.7);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.15, 0.85, 0.3);
    rightEye.scale.set(0.7, 0.7, 0.7);
    group.add(rightEye);

    group.position.x = xPos;
    group.userData.isAttacking = false;
    group.userData.originalX = xPos;
    group.userData.body = body;
    group.userData.pokemon = pkm;

    scene.add(group);
    return group;
}

function handleAttack(attackName) {
    if (!battleState.battleActive || !battleState.playerTurn) return;

    const attack = attacks[attackName];
    battleState.playerTurn = false;
    battleState.lastAttack = attackName;

    // Animación de ataque del jugador
    animateAttack(playerPokemon, true, attack);

    setTimeout(() => {
        let damage = attack.damage;
        if (!attack.defense) {
            battleState.enemyHP = Math.max(0, battleState.enemyHP - damage);
            updateEnemyHP();
            createDamageText(enemyPokemon.position, damage);
            updateBattleMessage(`¡Tu ${document.getElementById('playerName').textContent} usó ${attackName}! Causó ${damage} de daño.`);
        } else {
            updateBattleMessage(`¡Tu ${document.getElementById('playerName').textContent} se defendió!`);
        }

        if (battleState.enemyHP <= 0) {
            updateBattleMessage('¡GANASTE LA BATALLA!');
            battleState.battleActive = false;
            disableAttacks();
            return;
        }

        setTimeout(() => {
            // IA del enemigo
            const enemyAttackKeys = Object.keys(attacks);
            const enemyAttack = enemyAttackKeys[Math.floor(Math.random() * enemyAttackKeys.length)];
            const enemyAtackData = attacks[enemyAttack];

            animateAttack(enemyPokemon, false, enemyAtackData);

            setTimeout(() => {
                let enemyDamage = enemyAtackData.damage;
                if (!enemyAtackData.defense) {
                    battleState.playerHP = Math.max(0, battleState.playerHP - enemyDamage);
                    updatePlayerHP();
                    createDamageText(playerPokemon.position, enemyDamage);
                    updateBattleMessage(`¡El ${document.getElementById('enemyName').textContent} usó ${enemyAttack}! Causó ${enemyDamage} de daño.`);
                } else {
                    updateBattleMessage(`¡El ${document.getElementById('enemyName').textContent} se defendió!`);
                }

                if (battleState.playerHP <= 0) {
                    updateBattleMessage('¡PERDISTE LA BATALLA!');
                    battleState.battleActive = false;
                    disableAttacks();
                    return;
                }

                battleState.playerTurn = true;
                updateBattleMessage('¡Tu turno! Elige un ataque.');
            }, 300);
        }, 800);
    }, 300);
}

function animateAttack(pokemon, isPlayer, attack) {
    const direction = isPlayer ? 1 : -1;
    const originalX = pokemon.userData.originalX;

    // Movimiento
    let progress = 0;
    const startAttack = () => {
        progress += 0.2;
        pokemon.position.x = originalX + direction * Math.sin(progress) * 0.8;
        pokemon.position.y = Math.abs(Math.sin(progress * 0.75)) * 0.5;

        if (progress < Math.PI) {
            requestAnimationFrame(startAttack);
        } else {
            pokemon.position.x = originalX;
            pokemon.position.y = 0;
        }
    };
    startAttack();
    
    // Crear efecto de ataque
    if (progress === 0) {
        setTimeout(() => {
            createAttackEffect(pokemon.position.clone(), isPlayer, attack);
        }, 100);
    }
}

function updatePlayerHP() {
    const percentage = (battleState.playerHP / battleState.playerMaxHP) * 100;
    document.getElementById('playerHP').style.width = percentage + '%';
    document.getElementById('playerHPText').textContent = `${battleState.playerHP}/${battleState.playerMaxHP} HP`;
}

function updateEnemyHP() {
    const percentage = (battleState.enemyHP / battleState.enemyMaxHP) * 100;
    document.getElementById('enemyHP').style.width = percentage + '%';
    document.getElementById('enemyHPText').textContent = `${battleState.enemyHP}/${battleState.enemyMaxHP} HP`;
}

function updateBattleMessage(message) {
    document.getElementById('battleMessage').textContent = message;
}

function disableAttacks() {
    document.querySelectorAll('.attack-btn').forEach(btn => {
        btn.disabled = true;
    });
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// EFECTOS VISUALES DE ATAQUE
function createDamageText(position, damage) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(damage.toString(), 32, 32);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.position.copy(position);
    mesh.position.y += 1.5;
    scene.add(mesh);

    let time = 0;
    const anim = () => {
        time += 0.05;
        mesh.position.y += 0.05;
        mesh.material.opacity = 1 - (time / 2);

        if (time < 2) {
            requestAnimationFrame(anim);
        } else {
            scene.remove(mesh);
        }
    };
    anim();
}

function createAttackEffect(start, isPlayer, attack) {
    const target = isPlayer ? enemyPokemon : playerPokemon;
    
    switch(attack.effectType) {
        case 'lightning':
            createLightningEffect(start, target.position, attack.color);
            break;
        case 'thunder':
            createThunderEffect(start, target.position, attack.color);
            break;
        case 'wind':
            createWindEffect(start, isPlayer ? 1 : -1);
            break;
        case 'shield':
            createShieldEffect(start, attack.color);
            break;
    }
}

function createLightningEffect(start, end, color) {
    const points = [];
    points.push(new THREE.Vector3(start.x, start.y, start.z));
    
    const segments = 10;
    for (let i = 1; i < segments; i++) {
        const t = i / segments;
        points.push(new THREE.Vector3(
            start.x + (end.x - start.x) * t + (Math.random() - 0.5) * 0.3,
            start.y + (end.y - start.y) * t + (Math.random() - 0.5) * 0.3,
            start.z + (end.z - start.z) * t + (Math.random() - 0.5) * 0.3
        ));
    }
    points.push(new THREE.Vector3(end.x, end.y, end.z));

    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(curve, 20, 0.1, 4, false);
    const material = new THREE.MeshBasicMaterial({ 
        color: color, 
        emissive: color, 
        emissiveIntensity: 1
    });
    const lightning = new THREE.Mesh(geometry, material);
    scene.add(lightning);

    setTimeout(() => { scene.remove(lightning); }, 200);
    createExplosionParticles(end, color, 30);
}

function createThunderEffect(start, end, color) {
    const direction = end.clone().sub(start).normalize();
    const distance = start.distanceTo(end);
    
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const pos = start.clone().add(direction.clone().multiplyScalar(distance * (i / 5)));
            const geometry = new THREE.SphereGeometry(0.4 + Math.random() * 0.4, 16, 16);
            const material = new THREE.MeshBasicMaterial({ 
                color: color, 
                emissive: color, 
                emissiveIntensity: 0.9
            });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.copy(pos);
            scene.add(sphere);
            
            setTimeout(() => { scene.remove(sphere); }, 400);
        }, i * 50);
    }
    
    createExplosionParticles(end, color, 50);
}

function createWindEffect(position, direction) {
    for (let i = 0; i < 20; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.05 + Math.random() * 0.08, 8, 8),
            new THREE.MeshBasicMaterial({ 
                color: 0xff9800, 
                transparent: true,
                opacity: 0.7,
                emissive: 0xff9800,
                emissiveIntensity: 0.5
            })
        );
        
        particle.position.copy(position);
        particle.velocity = new THREE.Vector3(
            direction * (1.5 + Math.random() * 2.5),
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 1
        );
        particle.userData.life = 1;
        particle.userData.isMoving = true;
        
        scene.add(particle);
        particles.push(particle);
    }
}

function createShieldEffect(position, color) {
    const geometry = new THREE.IcosahedronGeometry(1.2, 4);
    const material = new THREE.MeshBasicMaterial({ 
        color: color, 
        wireframe: true,
        transparent: true,
        opacity: 0.7,
        emissive: color,
        emissiveIntensity: 0.6
    });
    const shield = new THREE.Mesh(geometry, material);
    shield.position.copy(position);
    shield.userData.birthTime = Date.now();
    shield.userData.type = 'shield';
    
    scene.add(shield);
    particles.push(shield);
}

function createExplosionParticles(position, color, count) {
    for (let i = 0; i < count; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.06 + Math.random() * 0.1, 8, 8),
            new THREE.MeshBasicMaterial({ 
                color: color,
                emissive: color,
                emissiveIntensity: 0.8
            })
        );
        
        const angle = Math.random() * Math.PI * 2;
        const elevation = Math.random() * Math.PI;
        const velocity = 2.5 + Math.random() * 3;
        
        particle.position.copy(position);
        particle.velocity = new THREE.Vector3(
            Math.cos(angle) * Math.sin(elevation) * velocity,
            Math.cos(elevation) * velocity,
            Math.sin(angle) * Math.sin(elevation) * velocity
        );
        particle.userData.life = 1;
        particle.userData.isMoving = true;
        
        scene.add(particle);
        particles.push(particle);
    }
}


function animate() {
    requestAnimationFrame(animate);

    // Flotación realista de los pokémon
    const time = Date.now() * 0.001;
    
    if (playerPokemon) {
        playerPokemon.position.y = Math.sin(time * 1.5) * 0.15;
        playerPokemon.rotation.y = Math.sin(time * 0.5) * 0.1;
    }

    if (enemyPokemon) {
        enemyPokemon.position.y = Math.sin(time * 1.5 + 1) * 0.15;
        enemyPokemon.rotation.y = Math.sin(time * 0.5) * 0.1 + Math.PI;
    }

    // Actualizar partículas
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        if (p.userData.type === 'glitter') {
            // Parpadeo de brillo
            const elapsed = Date.now() - p.userData.birthTime;
            const progress = (elapsed % p.userData.period) / p.userData.period;
            p.material.opacity = Math.sin(progress * Math.PI) * 0.8;
        } else if (p.userData.type === 'shield') {
            // Rotación de escudo
            p.rotation.x += 0.02;
            p.rotation.y += 0.03;
            const elapsed = Date.now() - p.userData.birthTime;
            if (elapsed > 500) {
                scene.remove(p);
                particles.splice(i, 1);
            }
        } else if (p.userData.isMoving) {
            // Movimiento de partículas
            p.position.add(p.velocity);
            p.velocity.y -= 0.02; // Gravedad
            p.userData.life -= 0.01;
            p.material.opacity = Math.max(0, p.userData.life);
            
            if (p.userData.life <= 0) {
                scene.remove(p);
                particles.splice(i, 1);
            }
        }
    }

    renderer.render(scene, camera);
}

function resetBattle() {
    location.reload();
}

// Event listeners para los botones de ataque
document.querySelectorAll('.attack-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const attack = btn.getAttribute('data-attack');
        handleAttack(attack);
    });
});

// Botón de reset
document.getElementById('resetBtn').addEventListener('click', resetBattle);

// Resize listener
window.addEventListener('resize', onWindowResize);

window.addEventListener('load', init);

