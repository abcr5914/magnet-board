# 🧲 Alphabet Magnet Board

## 📖 What is this Project?
Alphabet Magnet Board is a seamless, digital recreation of the classic learning toy: the physical alphabet magnet board. It is a web-based, interactive sandbox where users can freely drag, drop, and arrange vibrant letter and number tiles on a virtual whiteboard. 

## 🎯 What is it Aimed to Do?
The core aim is to provide an accessible, tactile, and highly responsive learning environment. It is designed to act as an open-ended digital toy for spelling, letter recognition, and basic arithmetic. The primary focus is to ensure the interaction feels natural and delightful, mimicking the physical "snap" and manipulation of actual magnets.

## 🏆 What is it Achieving?
Through modern web technologies, this project achieves:
- **True Cross-Device Fluidity**: By using unified touch and pointer sensors, it provides a flawless drag-and-drop experience on both mobile/tablets and desktop monitors.
- **Infinite Scaling**: Utilizing viewport-based math (`vmin`, CSS `clamp`), the board proportionally sizes tiles so they are easily grabbable on a small smartphone yet not comically huge on a 4K display.
- **Micro-interactions & Polish**: The vibrant "Fredoka" font, dynamic drop shadows mimicking depth, and satisfying `magnet-pop` animations upon dropping create a premium feel that delights the user.

## 🧑‍🤝‍🧑 Who is it For?
- **Children (Toddlers to Early Grade School)**: As a safe, ad-free sandbox for learning the alphabet, spelling out their name, or making simple equations.
- **Educators & Parents**: As a tool on interactive smartboards or shared tablets to demonstrate phonetic combinations and math problems.
- **Web Developers**: As a sophisticated reference implementation of touch-first drag-and-drop interfaces using modern React architecture.

## ⚙️ How is it Working?
The application is built primarily with **React** and **Tailwind CSS**, utilizing the **`@dnd-kit/core`** framework for its robust, accessible drag-and-drop mechanics. 

Instead of an intricate multi-page router or complex backend, this is a highly optimized client-side Single Page Application (SPA). Here's a structural breakdown of how it ticks under the hood:

### 1. Board Layout & Coordinate System
The UI is securely split into two main sections optimized for comfort and reachability:
- **The Whiteboard (Top Half)**: Acts as a central drop zone. Tiles placed here are absolutely positioned using `(x, y)` coordinates relative to the board boundaries.
- **The Tray (Bottom Half)**: Acts as an infinite magnetic dispenser. It uses a CSS flex-wrap layout, seamlessly organizing the alphabet (A-Z) or numbers (0-9) so they naturally reflow and fit optimally based on screen width.

### 2. State & Drag-and-Drop Flow
The `App` component holds a single array of `tiles` in state, keeping track of exactly what lives on the whiteboard (structured as `{ uid, letter, x, y }`). 

When a drag event concludes, the engine invokes a high-level callback. The business logic performs one of two processes depending on where the item came from:

```mermaid
stateDiagram-v2
    direction TB
    state "User Grabs a Magnet" as Start
    state "Check Origin: Tray or Whiteboard?" as CheckOrigin
    state "Generate Unique ID & Add to Array" as CreateNew
    state "Update element's X/Y Coordinates" as UpdateCoords
    state "Clamp (x, y) to Whiteboard boundaries" as ClampCoords
    state "Render updated Tile Array" as Render

    Start --> CheckOrigin
    CheckOrigin --> CreateNew: 1. Dragged from Tray (New Item)
    CheckOrigin --> UpdateCoords: 2. Dragged from Whiteboard (Move Item)
    
    CreateNew --> ClampCoords
    UpdateCoords --> ClampCoords
    ClampCoords --> Render
```

### 3. Component Architecture and Rendering
To keep drag operations incredibly smooth (60fps), the visual layout separates presentation logic from drag mechanics:
- **`Tile`**: A pure, visual component carrying only styling (colors, size, shadows).
- **`Key`**: A wrapper for items resting in the tray, attaching `Draggable` listeners and flagging itself as originating from the "keyboard".
- **`BoardPiece`**: A wrapper for items currently living on the whiteboard, tracking existing coordinates.
- **`DragOverlay`**: When an item is actively dragged, this overlay is rendered on top of everything else (highest z-index). It creates a "lifted" tile visual that follows the user's cursor or finger without being restricted by the normal Document Object Model (DOM) layers.

Here is a sequence visualizing this interaction:

```mermaid
sequenceDiagram
    participant User
    participant Sensor as @dnd-kit Sensors
    participant Context as Drag Engine
    participant State as React State (tiles)
    
    User->>Sensor: Touch/Click "A" in Tray
    Sensor->>Context: Initiate DragStart (Origin: 'keyboard')
    Context->>User: Display floating "A" DragOverlay
    User->>Sensor: Drag finger towards Whiteboard
    User->>Sensor: Release finger
    Sensor->>Context: Trigger DragEnd (delta x,y)
    Context->>State: Append {uid: 1, letter: 'A', x: 200, y: 150}
    State-->>User: Whiteboard immediately renders the newly rooted tile
```

## 🚀 Running the Project

To run this project locally, make sure you have Node.js installed, then:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the provided `localhost` link in your browser to start playing!
