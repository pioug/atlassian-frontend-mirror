# @atlaskit/editor-code-format-provider

## 1.0.30

### Patch Changes

- Updated dependencies

## 1.0.29

### Patch Changes

- Updated dependencies

## 1.0.28

### Patch Changes

- Updated dependencies

## 1.0.27

### Patch Changes

- Updated dependencies

## 1.0.26

### Patch Changes

- Updated dependencies

## 1.0.25

### Patch Changes

- Updated dependencies

## 1.0.24

### Patch Changes

- Updated dependencies

## 1.0.23

### Patch Changes

- Updated dependencies

## 1.0.22

### Patch Changes

- Updated dependencies

## 1.0.21

### Patch Changes

- Updated dependencies

## 1.0.20

### Patch Changes

- Updated dependencies

## 1.0.19

### Patch Changes

- Updated dependencies

## 1.0.18

### Patch Changes

- Updated dependencies

## 1.0.17

### Patch Changes

- Updated dependencies

## 1.0.16

### Patch Changes

- Updated dependencies

## 1.0.15

### Patch Changes

- Updated dependencies

## 1.0.14

### Patch Changes

- Updated dependencies

## 1.0.13

### Patch Changes

- Updated dependencies

## 1.0.12

### Patch Changes

- Updated dependencies

## 1.0.11

### Patch Changes

- Updated dependencies

## 1.0.10

### Patch Changes

- Updated dependencies

## 1.0.9

### Patch Changes

- Updated dependencies

## 1.0.8

### Patch Changes

- Updated dependencies

## 1.0.7

### Patch Changes

- Updated dependencies

## 1.0.6

### Patch Changes

- Updated dependencies

## 1.0.5

### Patch Changes

- Updated dependencies

## 1.0.4

### Patch Changes

- Updated dependencies

## 1.0.3

### Patch Changes

- Updated dependencies

## 1.0.2

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [`f2dc9097319f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2dc9097319f0) - ###
  Dropped support for _legacy_ Typescript 4 types. **Typescript 5 is now the new minimum**.

  Removes the `typesVersions` property and `dist/types-ts4.5` directory from the dist.

  Types are now exclusively via the `"types": "dist/types/index.d.ts"` property.

  ```diff
  - "typesVersions": {
  -    ">=4.5 <4.9": {
  -        "*": [
  -            "dist/types-ts4.5/*",
  -            "dist/types-ts4.5/index.d.ts"
  -        ]
  -    }
  - },
  ```

### Patch Changes

- Updated dependencies

## 0.0.1

### Patch Changes

- [`ff0d47c808e14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff0d47c808e14) -
  Add provider-based opt-in for the code block formatting button.
- Updated dependencies
