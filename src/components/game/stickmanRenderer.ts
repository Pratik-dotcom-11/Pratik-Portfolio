import type {GameState, PlayerState} from './types';

interface DrawStickmanOptions {
  ctx: CanvasRenderingContext2D;
  player: PlayerState;
  groundY: number;
  scale: number;
  gameState: GameState;
  reducedMotion: boolean;
}

/**
 * Draws Pratik's exact stickman character identity from src/components/hobbies/scenes/PratikStickman.tsx:
 * - Tousled dark hair silhouette (#171626) on warm ivory head sphere (#FFFDF9, r=17)
 * - Mood-reactive blinking eyes and smile/focus/hurt mouth
 * - Athletic capsule torso (#1E1D33) with #6455E8 chest accent stripe
 * - Articulated arms with hand circles and articulated legs with #6455E8 sneakers
 * Anchored cleanly so feet contact `groundY` when `player.y === 0`.
 */
export function drawPratikStickman({
  ctx,
  player,
  groundY,
  scale,
  gameState,
  reducedMotion,
}: DrawStickmanOptions) {
  const footWorldY = groundY + player.y;
  const airHeight = Math.max(0, -player.y);

  // Dynamic ground shadow directly beneath Pratik (shrinks & softens as he rises)
  const shadowRatio = Math.max(0.32, 1 - airHeight / (155 * scale));
  ctx.save();
  ctx.fillStyle = `rgba(100, 85, 232, ${(0.2 * shadowRatio).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(
    player.x + 2 * scale,
    groundY + 3 * scale,
    20 * scale * shadowRatio,
    4.6 * scale * shadowRatio,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // Compute squash & stretch around feet anchor
  const squashY = 1 - player.landingSquash * 0.13 + player.launchStretch * 0.07;
  const squashX = 1 + player.landingSquash * 0.11 - player.launchStretch * 0.05;

  // Body lean & vertical bob
  let bodyLean = 0;
  let bobY = 0;

  if (gameState === 'READY') {
    bobY = reducedMotion ? 0 : Math.sin(player.idlePhase * 2.5) * 1.8;
    bodyLean = 0.02;
  } else if (gameState === 'GAME_OVER') {
    bodyLean = -0.26;
    bobY = 2;
  } else if (!player.isGrounded) {
    // Tilt subtly upward on takeoff, level off at apex, lean forward falling
    bodyLean = Math.max(-0.14, Math.min(0.18, player.vy * 0.00022));
    bobY = 0;
  } else {
    bodyLean = 0.14; // Energetic sprint lean
    bobY = reducedMotion ? 0 : -Math.abs(Math.sin(player.stridePhase)) * 3.4;
  }

  ctx.save();
  ctx.translate(player.x, footWorldY + bobY * scale);
  ctx.scale(scale * squashX, scale * squashY);
  ctx.rotate(bodyLean);

  // Hip anchor in local character coordinates (feet bottom = 0, hip = -48, shoulder = -82, head = -106)
  const hipY = -48;

  // Compute limb angles (radians) for Left Leg, Right Leg, Back Arm, Front Arm
  let leg1Hip = -0.14;
  let leg1Knee = 0.18;
  let leg2Hip = 0.14;
  let leg2Knee = 0.08;
  let armBackAngle = 0.14;
  let armBackElbow = 0.25;
  let armFrontAngle = -0.14;
  let armFrontElbow = 0.35;

  if (gameState === 'READY') {
    const sway = reducedMotion ? 0 : Math.sin(player.idlePhase * 2.5) * 0.05;
    leg1Hip = -0.14;
    leg1Knee = 0.08;
    leg2Hip = 0.16;
    leg2Knee = 0.08;
    armBackAngle = 0.18 + sway;
    armBackElbow = 0.25;
    armFrontAngle = -0.22 - sway;
    armFrontElbow = 0.45;
  } else if (gameState === 'GAME_OVER') {
    leg1Hip = -0.42;
    leg1Knee = 0.55;
    leg2Hip = 0.36;
    leg2Knee = 0.28;
    armBackAngle = -1.25;
    armBackElbow = 0.3;
    armFrontAngle = 0.95;
    armFrontElbow = 0.4;
  } else if (!player.isGrounded) {
    // Dynamic airborne jump pose: lead knee tucked high, trailing leg extended cleanly
    const airFactor = Math.max(-1, Math.min(1, player.vy / 560));
    leg1Hip = -0.62 + airFactor * 0.15;
    leg1Knee = 1.05;
    leg2Hip = 0.45 + airFactor * 0.12;
    leg2Knee = 0.42;
    armBackAngle = 0.72 + airFactor * 0.2;
    armBackElbow = 0.65;
    armFrontAngle = -1.15 + airFactor * 0.25;
    armFrontElbow = 0.7;
  } else {
    // Full sprinting cycle driven by world distance stridePhase
    const p = player.stridePhase;
    const s1 = Math.sin(p);
    const s2 = Math.sin(p + Math.PI);

    leg1Hip = s1 * 0.68;
    leg1Knee = s1 > 0 ? 0.15 + (1 - s1) * 0.35 : 0.25 + (-s1) * 0.85;

    leg2Hip = s2 * 0.68;
    leg2Knee = s2 > 0 ? 0.15 + (1 - s2) * 0.35 : 0.25 + (-s2) * 0.85;

    armBackAngle = s1 * 0.62;
    armBackElbow = 0.95;
    armFrontAngle = s2 * 0.62;
    armFrontElbow = 0.95;
  }

  // Helper to draw a 2-segment leg with #6455E8 sneaker
  const drawLeg = (hipX: number, thighAngle: number, kneeBend: number, isBack: boolean) => {
    const thighLen = 23;
    const shinLen = 22;

    const kneeX = hipX + Math.sin(thighAngle) * thighLen;
    const kneeY = hipY + Math.cos(thighAngle) * thighLen;

    const shinAngle = thighAngle - kneeBend;
    const ankleX = kneeX + Math.sin(shinAngle) * shinLen;
    const ankleY = kneeY + Math.cos(shinAngle) * shinLen;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle ink outline halo
    ctx.strokeStyle = isBack ? 'rgba(23, 22, 38, 0.75)' : '#171626';
    ctx.lineWidth = 6.8;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    // Sneaker (indigo accent matching PratikStickman)
    const toeDirX = Math.cos(shinAngle * 0.45);
    const toeDirY = -Math.sin(shinAngle * 0.45) * 0.35;
    ctx.strokeStyle = isBack ? '#4F46E5' : '#6455E8';
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(ankleX - 2 * toeDirX, ankleY + 1);
    ctx.lineTo(ankleX + 10.5 * toeDirX, ankleY + 1 + 5 * toeDirY);
    ctx.stroke();
  };

  // Helper to draw a 2-segment arm with ivory hand circle (#FFFDF9)
  const drawArm = (
    shoulderX: number,
    shoulderY: number,
    upperAngle: number,
    elbowBend: number,
    isBack: boolean
  ) => {
    const upperLen = 17;
    const foreLen = 15;

    const elbowX = shoulderX + Math.sin(upperAngle) * upperLen;
    const elbowY = shoulderY + Math.cos(upperAngle) * upperLen;

    const foreAngle = upperAngle + elbowBend;
    const handX = elbowX + Math.sin(foreAngle) * foreLen;
    const handY = elbowY + Math.cos(foreAngle) * foreLen;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isBack ? '#2C2A47' : '#1E1D33';
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Hand sphere
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#171626';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(handX, handY, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  // 1. Back arm & back leg (drawn behind torso for crisp depth)
  drawArm(-7, hipY - 32, armBackAngle, armBackElbow, true);
  drawLeg(-4, leg2Hip, leg2Knee, true);

  // 2. Neck & Healthy Athletic Capsule Torso (PratikTorso exact silhouette)
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1E1D33';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(0, hipY - 37);
  ctx.lineTo(0, hipY - 45);
  ctx.stroke();

  ctx.fillStyle = '#1E1D33';
  ctx.strokeStyle = '#171626';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, hipY - 35);
  ctx.bezierCurveTo(-11, hipY - 40, 11, hipY - 40, 11, hipY - 35);
  ctx.lineTo(8.5, hipY - 2);
  ctx.bezierCurveTo(8.5, hipY + 3, -8.5, hipY + 3, -8.5, hipY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature athletic chest stripe
  ctx.strokeStyle = '#6455E8';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-8.5, hipY - 28);
  ctx.quadraticCurveTo(0, hipY - 24, 8.5, hipY - 28);
  ctx.stroke();

  // 3. Front leg & front arm
  drawLeg(4, leg1Hip, leg1Knee, false);
  drawArm(7, hipY - 32, armFrontAngle, armFrontElbow, false);

  // 4. PratikHead at (0, hipY - 58) = (0, -106)
  ctx.save();
  ctx.translate(0, hipY - 58);

  // Subtle head counter-tilt for natural balance
  ctx.rotate(-bodyLean * 0.35);

  // Head sphere (#FFFDF9, r = 17)
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#171626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature tousled hair silhouette (exact curve from PratikHead facing right)
  ctx.fillStyle = '#171626';
  ctx.beginPath();
  ctx.moveTo(-16.5, -3);
  ctx.bezierCurveTo(-17.5, -16.5, -6, -22.5, 4.5, -20.5);
  ctx.bezierCurveTo(11.5, -19.5, 17.5, -14, 16.5, -5);
  ctx.bezierCurveTo(12, -11, 5, -12, -2, -10);
  ctx.bezierCurveTo(-7, -9, -12.5, -7, -16.5, -3);
  ctx.closePath();
  ctx.fill();

  // Expressive Eyes (facing right: dir = 1 -> x=1, x=9, y=-2)
  if (gameState === 'GAME_OVER') {
    // Crisp wincing >< eyes on collision
    ctx.strokeStyle = '#171626';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, -4.5);
    ctx.lineTo(3, -2);
    ctx.lineTo(-1, 0.5);
    ctx.moveTo(11, -4.5);
    ctx.lineTo(7, -2);
    ctx.lineTo(11, 0.5);
    ctx.stroke();

    // Surprised open O mouth
    ctx.fillStyle = '#171626';
    ctx.beginPath();
    ctx.ellipse(5.5, 7, 2.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Normal / blinking eyes
    if (player.isBlinking && !reducedMotion) {
      ctx.strokeStyle = '#171626';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-1, -2);
      ctx.lineTo(3, -2);
      ctx.moveTo(7, -2);
      ctx.lineTo(11, -2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#171626';
      ctx.beginPath();
      ctx.arc(1, -2, 2.0, 0, Math.PI * 2);
      ctx.arc(9, -2, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth: happy smile in READY or excited jump, focused smile while running
    if (gameState === 'READY' || !player.isGrounded) {
      ctx.strokeStyle = '#171626';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1, 5.5);
      ctx.quadraticCurveTo(5.5, 9.2, 8.5, 5.2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#171626';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 5.8);
      ctx.quadraticCurveTo(5.5, 7.6, 8.5, 5.6);
      ctx.stroke();
    }
  }

  ctx.restore(); // End head

  // 5. PratikNameTag above head (mirrors PratikStickman's architectural callout)
  ctx.save();
  ctx.translate(0, hipY - 82);
  ctx.rotate(-bodyLean);
  ctx.strokeStyle = 'rgba(100, 85, 232, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -10);
  ctx.stroke();

  ctx.fillStyle = '#6455E8';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#171626';
  ctx.font = "600 12px 'Bricolage Grotesque', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Pratik', 0, -13);
  ctx.restore();

  ctx.restore(); // End character root
}
