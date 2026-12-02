// The explorer only draws 2D shapes and type; use the corresponding p5 instance-mode addons.
import Core from 'p5/core';
import accessibility from 'p5/accessibility';
import dom from 'p5/dom';
import color from 'p5/color';
import shape from 'p5/shape';
import math from 'p5/math';
import typeAddon from 'p5/type';
import type p5 from 'p5';

accessibility(Core);
dom(Core);
color(Core);
shape(Core);
math(Core);
typeAddon(Core);
export default Core as typeof p5;
