#version 300 es

in vec3 aPos;

uniform mat4 uViewMatrix;
uniform mat4 uProjectionMatrix;
uniform mat4 uModelMatrix;

out vec3 vFragPos;

void main() {
    vec4 worldPos = uModelMatrix * vec4(aPos, 1.0);
    vFragPos = worldPos.xyz;
    gl_Position = uProjectionMatrix * uViewMatrix * worldPos;
}