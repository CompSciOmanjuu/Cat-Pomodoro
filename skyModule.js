// skyModule.js
import * as THREE from "three";

export class SkyModule {
    constructor(parentGroup) {
        this.parentGroup = parentGroup;

        // Sky
        const skyMaterial = new THREE.MeshBasicMaterial({ color: 0x598DFF });
        this.skyPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(350, 190),
            skyMaterial
        );
        this.skyPlane.position.set(150, 80, -9);
        parentGroup.add(this.skyPlane);
        
        this.skyWidth = 350;
        this.skyHeight = 190;
        this.skyCenterX = 150;
        this.skyCenterY = 80;


        // Clouds
        const loader = new THREE.TextureLoader();
        const cloudTexture = loader.load("public/fx_cloudalpha06.png");
        cloudTexture.wrapS = cloudTexture.wrapT = THREE.RepeatWrapping;
        cloudTexture.repeat.set(1, 1);

        this.cloudMaterial = new THREE.MeshBasicMaterial({
            map: cloudTexture,
            transparent: true,
            opacity: 0.5,
            depthWrite: false
        });

        this.cloudPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(350, 190),
            this.cloudMaterial
        );
        this.cloudPlane.position.set(150, 80, -8);
        parentGroup.add(this.cloudPlane);

        // Rain

        // wind
        this.windStrength = 0;
        this.windEnabled = false;


        this.rainEnabled = false;

        const rainCount = 400;
        const positions = new Float32Array(rainCount * 3);

        for (let i = 0; i < rainCount; i++) {
            positions[i * 3] =
                this.skyCenterX + (Math.random() - 0.5) * this.skyWidth;

            positions[i * 3 + 1] =
                this.skyCenterY + Math.random() * this.skyHeight;

            positions[i * 3 + 2] = -7.2;
        }

        const rainGeometry = new THREE.BufferGeometry();
        rainGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3)
        );

        const rainMaterial = new THREE.PointsMaterial({
            color: 0x9ecbff,
            size: 2.5,
            transparent: true,
            opacity: 0.85,
            depthWrite: false
        });

        this.rain = new THREE.Points(rainGeometry, rainMaterial);
        this.rain.visible = false;
        parentGroup.add(this.rain);
    }

    // Controls
    setSkyColor(hex) {
        this.skyPlane.material.color.set(hex);
    }

    setCloudsEnabled(enabled) {
        this.cloudPlane.visible = enabled;
    }

    setCloudOpacity(value) {
        this.cloudMaterial.opacity = value;
    }

    setRainEnabled(enabled) {
        this.rainEnabled = enabled;
        this.rain.visible = enabled;
    }

    setWindEnabled(enabled) {
        this.windEnabled = enabled;
    }

    setWindStrength(value) {
        this.windStrength = value;
    }

    animate() {
        // Clouds
        this.cloudPlane.material.map.offset.x += 0.0001;

        // Rain
        if (this.rainEnabled) {
            const pos = this.rain.geometry.attributes.position;

            for (let i = 0; i < pos.count; i++) {
                // Fall
                pos.array[i * 3 + 1] -= 2.8;

                // Wind push
                if (this.windEnabled) {
                    pos.array[i * 3] += this.windStrength;
                }

                // Reset when below sky
                if (pos.array[i * 3 + 1] < this.skyCenterY - this.skyHeight / 2) {
                    pos.array[i * 3 + 1] =
                        this.skyCenterY + this.skyHeight / 2;

                    pos.array[i * 3] =
                        this.skyCenterX + (Math.random() - 0.5) * this.skyWidth;
                }

                if (pos.array[i * 3] < this.skyCenterX - this.skyWidth / 2) {
                    pos.array[i * 3] += this.skyWidth;
                }
                if (pos.array[i * 3] > this.skyCenterX + this.skyWidth / 2) {
                    pos.array[i * 3] -= this.skyWidth;
                }
            }

            pos.needsUpdate = true;
        }

    }
}
