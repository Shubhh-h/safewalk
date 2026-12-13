# SafeWalk landing page

Start the backend in `safewalk/server` with `npm start` and the frontend in `safewalk/client` with `npm run dev`. The existing Vite proxy expects the API on port 3004.

The home page lives at `/`. Use `/#app` for the map, `/#app/route` for the planner, or `/#app/reports` for reports. The landing page, walkthrough, and timer run independently of the API. The timer stores only the deadline in the tab’s session storage. The reminder appears in the tab, and no messages are sent.

Prototype scores use daylight, distance and typical travel speeds. They exclude incident history. The preview time, distance, and score illustrate a fictional walk. The route engine returns a route before SafeWalk estimates a score. It does not compare alternative routes for safety.

## Artwork

The built-in image generation tool created the scene. The final asset is `src/assets/safewalk-city.webp` at 1774 × 887. The path and pulse coordinates in `src/landing/CityScene.jsx` match this image. The walkthrough uses separate SVG geometry in `src/landing/Walkthrough.jsx`.

### Generation prompt

```text
Use case: stylized-concept
Asset type: ultrawide 2:1 full-bleed hero background artwork for a premium personal safety navigation app. Art only, absolutely NO typography, NO UI.
Create a spectacular, cinematic, extremely polished high-end 3D night city navigation scene. An angled aerial view looking down at a beautifully detailed, dimensional miniature modern city at midnight. Streets and dense city blocks recede into deep atmospheric blue haze at the top. Modern midrise and tall buildings with dark navy facades, roofs, scattered tiny warm golden lit windows, sidewalks, crosswalks, trees and amber street lamps. Reflections of lights on dark asphalt, soft bloom, exquisite tiny details, depth of field, like premium Octane 3D product art. This is a city filling the frame edge to edge, viewed from above at a diagonal, no sky.
Asymmetric composition is essential. All of the visual interest is on the RIGHT. LEFT 40 percent is nearly empty very deep ink navy darkness, a smooth dark shadow fading seamlessly into the city, only very faint traces of buildings in that area. The dominant hero object, at 75 percent of image width and 40 percent of height, is a single oversized, iconic, glossy luminous mint-turquoise glass 3D teardrop-shaped map location pin floating upright above a street intersection. Its thick layered translucent beveled edge catches bright glints of mint and cyan light, its front faces the viewer slightly turned with a visible glass side. Inlaid into its front is a dark deep-teal circular inset with a single bold pristine luminous white checkmark. The pin should be striking and sculptural, about 25 percent of the image height. It throws turquoise light on its surroundings and hovers above glowing thin concentric mint rings on the street surface.
A single bright, continuous mint neon navigation route with luminous core follows the middle of the streets. It starts with a bright round location dot in the near foreground at 53 percent width and 82 percent height, winds in a beautiful clear zigzag with rounded bends around two city blocks, leading the eye back up to the glowing rings beneath the pin. The glowing path must be clearly visible, with beautiful reflected light on the road. Keep entire route and pin within the right 55 percent of the frame. Use deep rich navy, sapphire blue and cool petrol shadows, warm little amber lights, vibrant mint-green and turquoise lighting along the path. Cinematic contrast and impeccable art direction, immersive, premium and reassuring. Absolutely no words, no labels, no additional icons, no panels, no text, no logos, no watermarks, no interface, no border.
```

## Area estimates

Central Delhi uses server/data/delhi.osm.json.gz from © OpenStreetMap contributors, 2026-12-13, distributed under the [Open Database License](https://www.openstreetmap.org/copyright). Extract bounds 28.48,77.07 to 28.76,77.36. Outside the core, OVERPASS_URL optionally sets the interpreter endpoint. The default Mail.ru mirror receives rounded bounding boxes. Responses are cached for an hour with up to four tiles per route. Unknown locations fall back to time and distance. No live traffic or operational status is inferred. The weights are illustrative and unvalidated.
