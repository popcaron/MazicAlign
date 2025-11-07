import { Scene, Mesh, Vector3, Quaternion, Color3, StandardMaterial } from '@babylonjs/core';
import { SceneLoader } from '@babylonjs/core/Loading/sceneLoader';
import type { Transform } from '@types/stl.types';

/**
 * STL 파일 로드
 */
export const loadSTLFile = async (
  scene: Scene,
  fileUrl: string,
  fileName: string
): Promise<Mesh> => {
  return new Promise((resolve, reject) => {
    SceneLoader.ImportMesh(
      '',
      fileUrl,
      '',
      scene,
      (meshes) => {
        if (meshes.length === 0) {
          reject(new Error('No meshes loaded from STL file'));
          return;
        }

        // 첫 번째 메쉬를 가져오거나 모든 메쉬를 병합
        let mesh: Mesh;
        if (meshes.length === 1) {
          mesh = meshes[0] as Mesh;
        } else {
          // 여러 메쉬를 하나로 병합
          mesh = Mesh.MergeMeshes(
            meshes as Mesh[],
            true,
            true,
            undefined,
            false,
            true
          ) as Mesh;
        }

        // 메쉬 이름 설정
        mesh.name = fileName;
        mesh.id = fileName;

        // 기본 재질 설정
        const material = new StandardMaterial(`${fileName}_material`, scene);
        material.diffuseColor = new Color3(0.8, 0.8, 0.9);
        material.specularColor = new Color3(0.2, 0.2, 0.2);
        mesh.material = material;

        // 메쉬 최적화
        mesh.convertToFlatShadedMesh();

        resolve(mesh);
      },
      null,
      (scene, message, exception) => {
        reject(new Error(`Failed to load STL: ${message}`));
      },
      '.stl'
    );
  });
};

/**
 * 메쉬에 Transform 적용
 */
export const applyTransform = (mesh: Mesh, transform: Transform): void => {
  // Translation 적용
  mesh.position = new Vector3(
    transform.translation.x,
    transform.translation.y,
    transform.translation.z
  );

  // Rotation 적용 (Quaternion)
  mesh.rotationQuaternion = new Quaternion(
    transform.rotation.x,
    transform.rotation.y,
    transform.rotation.z,
    transform.rotation.w
  );

  // Scale 적용
  mesh.scaling = new Vector3(transform.scale.x, transform.scale.y, transform.scale.z);
};

/**
 * 메쉬에서 현재 Transform 가져오기
 */
export const getTransformFromMesh = (mesh: Mesh): Transform => {
  const rotation = mesh.rotationQuaternion || Quaternion.Identity();

  return {
    translation: {
      x: mesh.position.x,
      y: mesh.position.y,
      z: mesh.position.z,
    },
    rotation: {
      x: rotation.x,
      y: rotation.y,
      z: rotation.z,
      w: rotation.w,
    },
    scale: {
      x: mesh.scaling.x,
      y: mesh.scaling.y,
      z: mesh.scaling.z,
    },
  };
};

/**
 * 메쉬 이동
 */
export const translateMesh = (mesh: Mesh, delta: Vector3): void => {
  mesh.position.addInPlace(delta);
};

/**
 * 메쉬 회전 (Quaternion)
 */
export const rotateMesh = (mesh: Mesh, deltaQuaternion: Quaternion): void => {
  if (!mesh.rotationQuaternion) {
    mesh.rotationQuaternion = Quaternion.Identity();
  }
  mesh.rotationQuaternion = mesh.rotationQuaternion.multiply(deltaQuaternion);
};

/**
 * 메쉬 스케일
 */
export const scaleMesh = (mesh: Mesh, scaleFactors: Vector3): void => {
  mesh.scaling.multiplyInPlace(scaleFactors);
};

/**
 * 메쉬 색상 변경
 */
export const setMeshColor = (mesh: Mesh, color: Color3): void => {
  if (mesh.material instanceof StandardMaterial) {
    mesh.material.diffuseColor = color;
  } else {
    const material = new StandardMaterial(`${mesh.name}_material`, mesh.getScene());
    material.diffuseColor = color;
    mesh.material = material;
  }
};

/**
 * 메쉬 하이라이트 (선택 시)
 */
export const highlightMesh = (mesh: Mesh, highlight: boolean): void => {
  if (highlight) {
    setMeshColor(mesh, new Color3(0.3, 0.7, 1.0)); // 파란색
  } else {
    setMeshColor(mesh, new Color3(0.8, 0.8, 0.9)); // 기본 회색
  }
};

/**
 * 메쉬 가시성 설정
 */
export const setMeshVisibility = (mesh: Mesh, visible: boolean): void => {
  mesh.isVisible = visible;
};
