#version 300 es
precision highp float;

out vec4 outColor;

in vec3 vFragPos;

void main() {
    vec3 color = vec3(1.0, 1.0, 1.0);
    outColor = vec4(color, 1.0);
}