# Inside Building 인물과 도시의 제작 자료

## 가구·건축 모델과 재질

Studio.blend에 Blender 5.2에서 제작한 모델을 15개 컬렉션으로 나누었습니다. 카페 의자, 회전 의자, 소파의 좌방석·등쿠션·팔걸이와 장식 쿠션, 펜던트등, 컵과 받침, 화분, 에스프레소 머신, 원두 분쇄기, 크루아상, 계단 중심 기둥, 러닝머신과 덤벨입니다. 제어점과 베벨은 편집할 수 있습니다. 제작 스크립트가 곡면과 모서리, 노멀을 계산하고 축을 변환합니다. 런타임 변환기가 UV 경계를 유지하며 원거리 삼각형 수를 줄입니다. 저장한 모델은 가구 모듈에서 배치합니다. 건물 본체와 사람, 차량은 기존의 게임용 모델을 유지합니다.

|Poly Haven 원본|제작자|적용|
|---|---|---|
|[Wood Floor Worn](https://polyhaven.com/a/wood_floor_worn)|Dimitrios Savva|목재 바닥과 판재의 결, 노멀과 거칠기|
|[Wood Table 001](https://polyhaven.com/a/wood_table_001)|Dimitrios Savva, Rico Cilliers|가구, 책장, 계단의 목재|
|[Brown Leather](https://polyhaven.com/a/brown_leather)|Rob Tuytel|염색한 가죽 시트의 표면과 거칠기|
|[Modern Evening Street](https://polyhaven.com/a/modern_evening_street)|Grzegorz Wronkowski|해 질 무렵의 HDR 환경광과 금속, 유리의 반사|

위 4종은 [Poly Haven의 CC0 조건](https://polyhaven.com/license)에 따라 상업용 게임·영상 사용과 수정, 원본과 변환본의 재배포가 가능합니다. 필수 표기 사항은 없습니다. 텍스처는 1K JPG에서 WebP로 변환했고 HDR은 선형 광량을 평균해 512 × 256 RGBE로 저장했습니다. 음악과 효과음의 제작자, 사용 구간과 배포 조건은 [음악 및 현장 녹음](SOUND.md)에 정리했습니다.

## 인물 자료

게임에 적용한 모델과 동작만 기록했습니다. 최종 HTML에는 게임 골격에 맞춘 모델과 재질, 동작 데이터가 들어 있습니다. 플레이할 때 외부 서버나 Adobe 계정이 필요하지 않습니다.

## Adobe Mixamo

캐릭터와 동작의 원제작 및 제공처는 [Adobe Mixamo](https://www.mixamo.com/)입니다. 이번 작업에서는 Adobe 계정으로 로그인하거나 Mixamo 사이트에서 직접 내려받는 과정 없이 Three.js와 Babylon.js의 공개 예제에 포함된 자료를 사용했습니다. Babylon.js는 [해당 폴더의 출처 고지](https://github.com/BabylonJS/Assets/blob/master/mixamo/license.txt)에 Mixamo를 명시합니다.

| 제공 경로 | 사용한 자료 | 게임에 적용한 부분 |
|---|---|---|
| [Three.js r170 예제](https://github.com/mrdoob/three.js/tree/r170/examples/models/gltf) | [Michelle.glb](https://github.com/mrdoob/three.js/blob/r170/examples/models/gltf/Michelle.glb) | 운동복 차림의 몸체와 관절 가중치를 가져와 성인 체형으로 조정하고 별도의 얼굴과 손을 연결했습니다. |
| Three.js r170 예제 | [Xbot.glb](https://github.com/mrdoob/three.js/blob/r170/examples/models/gltf/Xbot.glb) | 걷기, 달리기, 대기, 끄덕임, 고개 젓기에 각각 `walk`, `run`, `idle`, `agree`, `headShake` 동작을 사용했습니다. |
| [Babylon.js 예제](https://github.com/BabylonJS/Assets/tree/master/mixamo/Animations) | [Walking.glb](https://assets.babylonjs.com/mixamo/Animations/Walking.glb) | 걸음 주기에 맞춰 골반, 척추, 어깨와 팔다리의 움직임을 옮겼습니다. |
| Babylon.js 예제 | [Catwalk Walking.glb](https://assets.babylonjs.com/mixamo/Animations/Catwalk%20Walking.glb) | 일부 인물의 걷는 자세와 보폭에 변화를 주는 데 사용했습니다. |
| Babylon.js 예제 | [Sitting Clap.glb](https://assets.babylonjs.com/mixamo/Animations/Sitting%20Clap.glb) | 박수치는 팔 동작을 제외하고 앉은 자세의 체중 이동과 고개 움직임을 추출했습니다. |

동작 변환 도구가 8개 동작을 게임용 관절 값으로 변환합니다. 인물 동작 코드가 계단 높이와 보행 거리에 맞춰 발 위치를 계산합니다. 대화할 때 말할 차례와 시선, 손짓, 책상에 손을 얹거나 컵을 드는 자세는 게임에서 별도로 계산합니다. 표정과 입술 움직임도 게임에서 생성합니다.

[Adobe의 Mixamo 이용 안내](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html)는 개인·상업·비영리 프로젝트의 게임과 영상에 캐릭터와 동작을 로열티 없이 사용할 수 있다고 설명합니다. 이 프로젝트에서는 완성된 게임과 그 플레이 영상에 통합한 형태로만 사용합니다. 원본 GLB와 추출한 개별 모델·동작 파일은 공개 저장소나 에셋 팩에 별도로 배포하지 않습니다. 예제 엔진의 오픈 소스 라이선스와 Mixamo 자료의 이용 조건은 구분합니다.

## Mint의 얼굴과 의상

아래 모델 19종의 제공처는 [Mint](https://mint.gg/free-3d-models)이며 각 링크는 해당 모델의 원본 페이지입니다. 모두 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 제공됩니다. 저작자 표시가 필수는 아니며 상업적 게임에 포함하거나 원본과 수정본을 재배포할 수 있습니다. Mixamo에서 가져온 부분에는 이 조건이 적용되지 않습니다.

### 얼굴 모델 16종

얼굴 변환 도구가 눈, 입술과 턱의 기준점을 맞추고 목선을 다듬어 얼굴 모델을 게임의 골격에 연결합니다. 원본의 색상과 노멀 맵은 WebP로 변환했습니다.

| 게임 내부 이름 | Mint 원본 | 게임 내부 이름 | Mint 원본 |
|---|---|---|---|
| `min` | [East Asian Man Head](https://mint.gg/free-3d-models/east-asian-man-head) | `yun` | [East Asian Woman Head](https://mint.gg/free-3d-models/east-asian-woman-head) |
| `jun` | [Southeast Asian Man Head](https://mint.gg/free-3d-models/southeast-asian-man-head) | `so` | [Southeast Asian Woman Head](https://mint.gg/free-3d-models/southeast-asian-woman-head) |
| `ryu` | [Middle Aged Man Head](https://mint.gg/free-3d-models/middle-aged-man-head) | `sil` | [Middle Aged Woman Head](https://mint.gg/free-3d-models/middle-aged-woman-head) |
| `ro` | [Young Man Head](https://mint.gg/free-3d-models/young-man-head) | `joo` | [Young Woman Head](https://mint.gg/free-3d-models/young-woman-head) |
| `an` | [Latin American Woman Head](https://mint.gg/free-3d-models/latin-american-woman-head) | `rin` | [Middle Eastern Woman Head](https://mint.gg/free-3d-models/middle-eastern-woman-head) |
| `vic` | [South Asian Man Head](https://mint.gg/free-3d-models/south-asian-man-head) | `leo` | [Bearded Man Head](https://mint.gg/free-3d-models/bearded-man-head) |
| `kate` | [European Woman Head](https://mint.gg/free-3d-models/european-woman-head) | `max` | [European Man Head](https://mint.gg/free-3d-models/european-man-head) |
| `ada` | [African Woman Head](https://mint.gg/free-3d-models/african-woman-head) | `em` | [African Man Head](https://mint.gg/free-3d-models/african-man-head) |

### 의상과 몸체 3종

의상 변환 도구에서 어깨, 팔꿈치, 손목과 다리 위치를 조정하고 게임용 관절별 가중치를 만들었습니다.

| 게임 내부 이름 | Mint 원본 | 용도 |
|---|---|---|
| `sweater` | [Woman in Casual Clothes](https://mint.gg/free-3d-models/woman-in-casual-clothes) | 캐주얼 상의와 바지 |
| `tee` | [Man in Casual Clothes](https://mint.gg/free-3d-models/man-in-casual-clothes) | 티셔츠와 일상복 |
| `track` | [Man in Gym Clothes](https://mint.gg/free-3d-models/man-in-gym-clothes) | 피트니스 스튜디오 운동복 |

## 도시와 자동차

주변 건물과 거리, 야간 조명은 도시 코드에서, 차량의 차체와 바퀴, 유리와 등화 장치는 자동차 코드에서 이 프로젝트를 위해 직접 제작했습니다.

렌더링에 사용한 [Three.js r170](https://github.com/mrdoob/three.js/tree/r170)과 예제 모듈의 [MIT 라이선스](https://github.com/mrdoob/three.js/blob/r170/LICENSE) 전문과 저작권 고지는 게임 HTML에 포함했습니다.
