#version 300 es
precision highp float;

uniform vec3 uColor;
out vec4 outColor;

in vec3 vFragPos;

void main() {
    vec3 color = uColor;
    outColor = vec4(color, 1.0);
}