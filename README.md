# Fresco-Bellows

A lightweight browser drawing game built with plain HTML, CSS, and JavaScript.

## Run

Open `index.html` in a modern browser and select **Play** on the start screen.
Choose a brush color and size, then click and drag on the canvas to draw. Use
**Clear canvas** to start over. Press and hold the bellows control to animate
the pump and send heat into the linked hearth network. Click a charged node to
select it, then drag it to a valid open scaffold rail to reposition it. Move
each node to its matching colored target ring to complete the puzzle.

## Keyboard controls

- Focus the canvas, then press `1`–`4` to select a charged node (`4` is available in Level 2).
- Use the arrow keys or `W`/`A`/`S`/`D` to move it to an adjacent rail socket.
- Focus the bellows control and hold `Space` to pump.
- Press `P` to pause or resume; the timer and hearth simulation pause too.
- Press `R` to instantly restart the current level, resetting its puzzle, hearths, timer, and drawing.
- Background music and gameplay sound effects begin after **Play**; use **Sound: On/Off** or press `M` while playing to toggle them.

The game uses a 960 × 540 logical canvas that scales responsively to a 16:9
display area. Its backing resolution accounts for high-density displays (up to
2×), while pointer input maps back into logical coordinates. A
`requestAnimationFrame` loop updates elapsed game time and renders the drawing
layer each frame over a Renaissance restoration scene with plaster walls, a
mosaic-tiled dome, timber scaffolding, and a stone floor. The canvas animates
bellows compression, temperature-responsive hearth glows and flames, and
embers rising from each hearth. The initial gameplay state is
level 1, score 0, elapsed time 00:00, 0% plaster dryness, and 0% pressure; the
HUD timer advances once per second. The restoration room includes a linked
three-hearth network with individual starting temperatures of 360°C, 305°C,
and 245°C.
Ambient music and short interaction cues are synthesized locally with the Web
Audio API, so no external audio files or network requests are needed. Level
changes, node alignment, pause/resume, and game completion also show animated
status feedback.
Each compression stroke raises heat through the network, with airflow tapering
across connected hearths. Hearths gradually cool toward the 20°C ambient
temperature when they are not being heated; releasing the control lets the
bellows expand. The charged-node puzzle has three colored nodes and seventeen
connected scaffold rail sockets, including a bridge between the two scaffold
frames. Nodes snap to reachable, unoccupied sockets, and matching their colored
targets updates the aligned-node counter. Drag collision detection prevents
node overlap, while nodes with the same charge cannot occupy one rail segment;
opposite charges can share a segment on separate sockets.
Plaster dries continuously, with heat from the hearth network and accumulated
bellows pressure speeding up the process. As it dries, the valid mouse-drag
snap range for nodes gradually shrinks from 34 to 16 logical pixels.
The HUD shows the game level and timer, each hearth temperature, plaster
condition, pressure, puzzle progress, and the currently selected node.
Level 1 begins with guided bellows practice: build 25% pressure and release
before the timer and plaster drying begin. Align all three nodes to unlock
Level 2, which adds a fourth node and a 60-second countdown. Pressure and
drying stay active during Level 2; timeout resets its puzzle and conditions.
After aligning the nodes, keep Hearth I at 360°C, Hearth II at 305°C, and
Hearth III at 245°C for 10 consecutive seconds to complete the campaign.
Runs end if a hearth stays at or above 650°C for 3 seconds, all hearths stay
below 80°C for 10 seconds, or brushwork exhausts the separate plaster supply.
Press P to pause or resume; R or Restart immediately resets the current level.
Restart restores the plaster supply and that level's starting conditions.
