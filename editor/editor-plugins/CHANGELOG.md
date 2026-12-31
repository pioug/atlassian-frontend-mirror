# @atlaskit/editor-plugins

## 19.0.0

### Major Changes

- [`1262ea37b906c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1262ea37b906c) -
  Remove the abandoned image-editing feature and the `platform_editor_add_image_editing` experiment,
  keeping its disabled behavior permanently.

  The media-editing plugin and facade entry points, `allowImageEditing` options, and dedicated
  image-editing messages are removed. Consumers must remove media-editing plugin
  registrations/imports and stop passing `allowImageEditing`. Image editing is no longer available
  from the media toolbar.

### Patch Changes

- Updated dependencies

## 18.1.32

### Patch Changes

- Updated dependencies

## 18.1.31

### Patch Changes

- Updated dependencies

## 18.1.30

### Patch Changes

- Updated dependencies

## 18.1.29

### Patch Changes

- Updated dependencies

## 18.1.28

### Patch Changes

- Updated dependencies

## 18.1.27

### Patch Changes

- Updated dependencies

## 18.1.26

### Patch Changes

- Updated dependencies

## 18.1.25

### Patch Changes

- Updated dependencies

## 18.1.24

### Patch Changes

- Updated dependencies

## 18.1.23

### Patch Changes

- Updated dependencies

## 18.1.22

### Patch Changes

- [`a27cbbf2fd569`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a27cbbf2fd569) -
  Remove `editor_inline_comments_on_inline_nodes` and keep inline comments enabled for emojis,
  statuses, dates, mentions and inline Smart Links.

  `@atlaskit/editor-common` removes `annotationMessages.createCommentInvalid`. Replace it with
  `annotationMessages.createCommentDisabled`. If you use `@atlaskit/editor-plugin-annotation`,
  upgrade it together with `@atlaskit/editor-common`.

- Updated dependencies

## 18.1.21

### Patch Changes

- Updated dependencies

## 18.1.20

### Patch Changes

- Updated dependencies

## 18.1.19

### Patch Changes

- Updated dependencies

## 18.1.18

### Patch Changes

- Updated dependencies

## 18.1.17

### Patch Changes

- Updated dependencies

## 18.1.16

### Patch Changes

- Updated dependencies

## 18.1.15

### Patch Changes

- Updated dependencies

## 18.1.14

### Patch Changes

- Updated dependencies

## 18.1.13

### Patch Changes

- Updated dependencies

## 18.1.12

### Patch Changes

- Updated dependencies

## 18.1.11

### Patch Changes

- Updated dependencies

## 18.1.10

### Patch Changes

- Updated dependencies

## 18.1.9

### Patch Changes

- Updated dependencies

## 18.1.8

### Patch Changes

- Updated dependencies

## 18.1.7

### Patch Changes

- Updated dependencies

## 18.1.6

### Patch Changes

- Updated dependencies

## 18.1.5

### Patch Changes

- Updated dependencies

## 18.1.4

### Patch Changes

- Updated dependencies

## 18.1.3

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- Updated dependencies

## 18.1.1

### Patch Changes

- Updated dependencies

## 18.1.0

### Minor Changes

- [`42e4f6b6e9a0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42e4f6b6e9a0b) -
  Add entry points for `@atlaskit/editor-plugin-external-state`,
  `@atlaskit/editor-plugin-node-context` and `@atlaskit/editor-plugin-numbered-headings`, and for
  new entry points in the mentions, quick-insert and toolbar plugins. Re-export types added to
  block-menu, card, loom, mentions, paste and show-diff.

### Patch Changes

- Updated dependencies

## 18.0.54

### Patch Changes

- Updated dependencies

## 18.0.53

### Patch Changes

- Updated dependencies

## 18.0.52

### Patch Changes

- Updated dependencies

## 18.0.51

### Patch Changes

- Updated dependencies

## 18.0.50

### Patch Changes

- Updated dependencies

## 18.0.49

### Patch Changes

- Updated dependencies

## 18.0.48

### Patch Changes

- Updated dependencies

## 18.0.47

### Patch Changes

- Updated dependencies

## 18.0.46

### Patch Changes

- Updated dependencies

## 18.0.45

### Patch Changes

- Updated dependencies

## 18.0.44

### Patch Changes

- Updated dependencies

## 18.0.43

### Patch Changes

- Updated dependencies

## 18.0.42

### Patch Changes

- Updated dependencies

## 18.0.41

### Patch Changes

- Updated dependencies

## 18.0.40

### Patch Changes

- Updated dependencies

## 18.0.39

### Patch Changes

- Updated dependencies

## 18.0.38

### Patch Changes

- Updated dependencies

## 18.0.37

### Patch Changes

- Updated dependencies

## 18.0.36

### Patch Changes

- Updated dependencies

## 18.0.35

### Patch Changes

- Updated dependencies

## 18.0.34

### Patch Changes

- Updated dependencies

## 18.0.33

### Patch Changes

- Updated dependencies

## 18.0.32

### Patch Changes

- Updated dependencies

## 18.0.31

### Patch Changes

- Updated dependencies

## 18.0.30

### Patch Changes

- Updated dependencies

## 18.0.29

### Patch Changes

- Updated dependencies

## 18.0.28

### Patch Changes

- Updated dependencies

## 18.0.27

### Patch Changes

- Updated dependencies

## 18.0.26

### Patch Changes

- Updated dependencies

## 18.0.25

### Patch Changes

- Updated dependencies

## 18.0.24

### Patch Changes

- Updated dependencies

## 18.0.23

### Patch Changes

- Updated dependencies

## 18.0.22

### Patch Changes

- Updated dependencies

## 18.0.21

### Patch Changes

- Updated dependencies

## 18.0.20

### Patch Changes

- Updated dependencies

## 18.0.19

### Patch Changes

- Updated dependencies

## 18.0.18

### Patch Changes

- Updated dependencies

## 18.0.17

### Patch Changes

- Updated dependencies

## 18.0.16

### Patch Changes

- Updated dependencies

## 18.0.15

### Patch Changes

- Updated dependencies

## 18.0.14

### Patch Changes

- Updated dependencies

## 18.0.13

### Patch Changes

- Updated dependencies

## 18.0.12

### Patch Changes

- Updated dependencies

## 18.0.11

### Patch Changes

- Updated dependencies

## 18.0.10

### Patch Changes

- Updated dependencies

## 18.0.9

### Patch Changes

- Updated dependencies

## 18.0.8

### Patch Changes

- Updated dependencies

## 18.0.7

### Patch Changes

- Updated dependencies

## 18.0.6

### Patch Changes

- Updated dependencies

## 18.0.5

### Patch Changes

- Updated dependencies

## 18.0.4

### Patch Changes

- Updated dependencies

## 18.0.3

### Patch Changes

- Updated dependencies

## 18.0.2

### Patch Changes

- Updated dependencies

## 18.0.1

### Patch Changes

- Updated dependencies

## 18.0.0

### Major Changes

- [`02dd0df86b715`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02dd0df86b715) -
  Clean up experiment `platform_editor_block_control_migration` (shipped). Block controls now always
  render through the UI control registry surfaces, so the legacy decoration APIs are removed.

  Breaking changes in `@atlaskit/editor-plugin-block-controls` (and its re-exports in
  `@atlaskit/editor-plugins/block-controls`):

  - Removed `BlockControlsPluginConfig.quickInsertButtonEnabled`. It had no effect. Use
    `QuickInsertPluginOptions.blockControlButtonEnabled` on the quick insert plugin instead.
  - Removed the `registerNodeDecoration` and `unregisterNodeDecoration` actions and the
    `NodeDecorationFactory` and `NodeDecorationFactoryParams` types. Registered decorations were no
    longer rendered. Register a component on the block controls right surface through the UI control
    registry (`BLOCK_CONTROLS_RIGHT_GROUP`) instead.
  - Removed `refreshAnchorName` and the `block-decoration-utils/anchor-name` entry point. Use the
    anchor name directly (`anchorName || ''`).

### Patch Changes

- Updated dependencies

## 17.0.146

### Patch Changes

- Updated dependencies

## 17.0.145

### Patch Changes

- Updated dependencies

## 17.0.144

### Patch Changes

- Updated dependencies

## 17.0.143

### Patch Changes

- Updated dependencies

## 17.0.142

### Patch Changes

- Updated dependencies

## 17.0.141

### Patch Changes

- Updated dependencies

## 17.0.140

### Patch Changes

- Updated dependencies

## 17.0.139

### Patch Changes

- Updated dependencies

## 17.0.138

### Patch Changes

- Updated dependencies

## 17.0.137

### Patch Changes

- Updated dependencies

## 17.0.136

### Patch Changes

- Updated dependencies

## 17.0.135

### Patch Changes

- Updated dependencies

## 17.0.134

### Patch Changes

- Updated dependencies

## 17.0.133

### Patch Changes

- Updated dependencies

## 17.0.132

### Patch Changes

- Updated dependencies

## 17.0.131

### Patch Changes

- Updated dependencies

## 17.0.130

### Patch Changes

- Updated dependencies

## 17.0.129

### Patch Changes

- Updated dependencies

## 17.0.128

### Patch Changes

- Updated dependencies

## 17.0.127

### Patch Changes

- Updated dependencies

## 17.0.126

### Patch Changes

- Updated dependencies

## 17.0.125

### Patch Changes

- Updated dependencies

## 17.0.124

### Patch Changes

- Updated dependencies

## 17.0.123

### Patch Changes

- Updated dependencies

## 17.0.122

### Patch Changes

- Updated dependencies

## 17.0.121

### Patch Changes

- Updated dependencies

## 17.0.120

### Patch Changes

- Updated dependencies

## 17.0.119

### Patch Changes

- Updated dependencies

## 17.0.118

### Patch Changes

- Updated dependencies

## 17.0.117

### Patch Changes

- Updated dependencies

## 17.0.116

### Patch Changes

- Updated dependencies

## 17.0.115

### Patch Changes

- Updated dependencies

## 17.0.114

### Patch Changes

- Updated dependencies

## 17.0.113

### Patch Changes

- Updated dependencies

## 17.0.112

### Patch Changes

- Updated dependencies

## 17.0.111

### Patch Changes

- Updated dependencies

## 17.0.110

### Patch Changes

- Updated dependencies

## 17.0.109

### Patch Changes

- Updated dependencies

## 17.0.108

### Patch Changes

- Updated dependencies

## 17.0.107

### Patch Changes

- Updated dependencies

## 17.0.106

### Patch Changes

- Updated dependencies

## 17.0.105

### Patch Changes

- Updated dependencies

## 17.0.104

### Patch Changes

- Updated dependencies

## 17.0.103

### Patch Changes

- Updated dependencies

## 17.0.102

### Patch Changes

- Updated dependencies

## 17.0.101

### Patch Changes

- Updated dependencies

## 17.0.100

### Patch Changes

- Updated dependencies

## 17.0.99

### Patch Changes

- Updated dependencies

## 17.0.98

### Patch Changes

- Updated dependencies

## 17.0.97

### Patch Changes

- Updated dependencies

## 17.0.96

### Patch Changes

- Updated dependencies

## 17.0.95

### Patch Changes

- Updated dependencies

## 17.0.94

### Patch Changes

- Updated dependencies

## 17.0.93

### Patch Changes

- Updated dependencies

## 17.0.92

### Patch Changes

- Updated dependencies

## 17.0.91

### Patch Changes

- Updated dependencies

## 17.0.90

### Patch Changes

- Updated dependencies

## 17.0.89

### Patch Changes

- Updated dependencies

## 17.0.88

### Patch Changes

- Updated dependencies

## 17.0.87

### Patch Changes

- Updated dependencies

## 17.0.86

### Patch Changes

- Updated dependencies

## 17.0.85

### Patch Changes

- Updated dependencies

## 17.0.84

### Patch Changes

- Updated dependencies

## 17.0.83

### Patch Changes

- Updated dependencies

## 17.0.82

### Patch Changes

- Updated dependencies

## 17.0.81

### Patch Changes

- Updated dependencies

## 17.0.80

### Patch Changes

- Updated dependencies

## 17.0.79

### Patch Changes

- Updated dependencies

## 17.0.78

### Patch Changes

- Updated dependencies

## 17.0.77

### Patch Changes

- Updated dependencies

## 17.0.76

### Patch Changes

- Updated dependencies

## 17.0.75

### Patch Changes

- Updated dependencies

## 17.0.74

### Patch Changes

- Updated dependencies

## 17.0.73

### Patch Changes

- Updated dependencies

## 17.0.72

### Patch Changes

- Updated dependencies

## 17.0.71

### Patch Changes

- Updated dependencies

## 17.0.70

### Patch Changes

- Updated dependencies

## 17.0.69

### Patch Changes

- Updated dependencies

## 17.0.68

### Patch Changes

- Updated dependencies

## 17.0.67

### Patch Changes

- Updated dependencies

## 17.0.66

### Patch Changes

- Updated dependencies

## 17.0.65

### Patch Changes

- Updated dependencies

## 17.0.64

### Patch Changes

- Updated dependencies

## 17.0.63

### Patch Changes

- Updated dependencies

## 17.0.62

### Patch Changes

- Updated dependencies

## 17.0.61

### Patch Changes

- Updated dependencies

## 17.0.60

### Patch Changes

- Updated dependencies

## 17.0.59

### Patch Changes

- Updated dependencies

## 17.0.58

### Patch Changes

- Updated dependencies

## 17.0.57

### Patch Changes

- Updated dependencies

## 17.0.56

### Patch Changes

- Updated dependencies

## 17.0.55

### Patch Changes

- Updated dependencies

## 17.0.54

### Patch Changes

- Updated dependencies

## 17.0.53

### Patch Changes

- Updated dependencies

## 17.0.52

### Patch Changes

- Updated dependencies

## 17.0.51

### Patch Changes

- Updated dependencies

## 17.0.50

### Patch Changes

- Updated dependencies

## 17.0.49

### Patch Changes

- Updated dependencies

## 17.0.48

### Patch Changes

- Updated dependencies

## 17.0.47

### Patch Changes

- Updated dependencies

## 17.0.46

### Patch Changes

- Updated dependencies

## 17.0.45

### Patch Changes

- Updated dependencies

## 17.0.44

### Patch Changes

- Updated dependencies

## 17.0.43

### Patch Changes

- Updated dependencies

## 17.0.42

### Patch Changes

- Updated dependencies

## 17.0.41

### Patch Changes

- Updated dependencies

## 17.0.40

### Patch Changes

- Updated dependencies

## 17.0.39

### Patch Changes

- Updated dependencies

## 17.0.38

### Patch Changes

- Updated dependencies

## 17.0.37

### Patch Changes

- Updated dependencies

## 17.0.36

### Patch Changes

- Updated dependencies

## 17.0.35

### Patch Changes

- Updated dependencies

## 17.0.34

### Patch Changes

- Updated dependencies

## 17.0.33

### Patch Changes

- Updated dependencies

## 17.0.32

### Patch Changes

- Updated dependencies

## 17.0.31

### Patch Changes

- Updated dependencies

## 17.0.30

### Patch Changes

- Updated dependencies

## 17.0.29

### Patch Changes

- Updated dependencies

## 17.0.28

### Patch Changes

- Updated dependencies

## 17.0.27

### Patch Changes

- Updated dependencies

## 17.0.26

### Patch Changes

- Updated dependencies

## 17.0.25

### Patch Changes

- Updated dependencies

## 17.0.24

### Patch Changes

- Updated dependencies

## 17.0.23

### Patch Changes

- Updated dependencies

## 17.0.22

### Patch Changes

- Updated dependencies

## 17.0.21

### Patch Changes

- Updated dependencies

## 17.0.20

### Patch Changes

- Updated dependencies

## 17.0.19

### Patch Changes

- Updated dependencies

## 17.0.18

### Patch Changes

- Updated dependencies

## 17.0.17

### Patch Changes

- Updated dependencies

## 17.0.16

### Patch Changes

- Updated dependencies

## 17.0.15

### Patch Changes

- Updated dependencies

## 17.0.14

### Patch Changes

- Updated dependencies

## 17.0.13

### Patch Changes

- Updated dependencies

## 17.0.12

### Patch Changes

- Updated dependencies

## 17.0.11

### Patch Changes

- Updated dependencies

## 17.0.10

### Patch Changes

- Updated dependencies

## 17.0.9

### Patch Changes

- Updated dependencies

## 17.0.8

### Patch Changes

- [`a2598c6c34043`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2598c6c34043) -
  Delete unreachable source files: stale generated re-export files in editor-plugins that were
  superseded by `entry-points/`, and the unused `Ellipses` and `RetryIcon` components in
  generative-ai-modal.
- Updated dependencies

## 17.0.7

### Patch Changes

- Updated dependencies

## 17.0.6

### Patch Changes

- Updated dependencies

## 17.0.5

### Patch Changes

- Updated dependencies

## 17.0.4

### Patch Changes

- Updated dependencies

## 17.0.3

### Patch Changes

- Updated dependencies

## 17.0.2

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- Updated dependencies

## 17.0.0

### Major Changes

- [`113b5bcc64f0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/113b5bcc64f0c) -
  Remove the platform_editor_diff_reveal_animation feature gate and the unused diff reveal
  animation. Removes the `RevealMode` and `RevealOptions` types and the `PMDiffParams` `reveal`
  option.

### Patch Changes

- Updated dependencies

## 16.2.91

### Patch Changes

- Updated dependencies

## 16.2.90

### Patch Changes

- Updated dependencies

## 16.2.89

### Patch Changes

- Updated dependencies

## 16.2.88

### Patch Changes

- Updated dependencies

## 16.2.87

### Patch Changes

- Updated dependencies

## 16.2.86

### Patch Changes

- Updated dependencies

## 16.2.85

### Patch Changes

- Updated dependencies

## 16.2.84

### Patch Changes

- Updated dependencies

## 16.2.83

### Patch Changes

- Updated dependencies

## 16.2.82

### Patch Changes

- Updated dependencies

## 16.2.81

### Patch Changes

- Updated dependencies

## 16.2.80

### Patch Changes

- Updated dependencies

## 16.2.79

### Patch Changes

- Updated dependencies

## 16.2.78

### Patch Changes

- Updated dependencies

## 16.2.77

### Patch Changes

- Updated dependencies

## 16.2.76

### Patch Changes

- Updated dependencies

## 16.2.75

### Patch Changes

- Updated dependencies

## 16.2.74

### Patch Changes

- Updated dependencies

## 16.2.73

### Patch Changes

- Updated dependencies

## 16.2.72

### Patch Changes

- Updated dependencies

## 16.2.71

### Patch Changes

- Updated dependencies

## 16.2.70

### Patch Changes

- Updated dependencies

## 16.2.69

### Patch Changes

- Updated dependencies

## 16.2.68

### Patch Changes

- Updated dependencies

## 16.2.67

### Patch Changes

- Updated dependencies

## 16.2.66

### Patch Changes

- Updated dependencies

## 16.2.65

### Patch Changes

- Updated dependencies

## 16.2.64

### Patch Changes

- Updated dependencies

## 16.2.63

### Patch Changes

- Updated dependencies

## 16.2.62

### Patch Changes

- Updated dependencies

## 16.2.61

### Patch Changes

- Updated dependencies

## 16.2.60

### Patch Changes

- Updated dependencies

## 16.2.59

### Patch Changes

- Updated dependencies

## 16.2.58

### Patch Changes

- Updated dependencies

## 16.2.57

### Patch Changes

- Updated dependencies

## 16.2.56

### Patch Changes

- Updated dependencies

## 16.2.55

### Patch Changes

- Updated dependencies

## 16.2.54

### Patch Changes

- Updated dependencies

## 16.2.53

### Patch Changes

- Updated dependencies

## 16.2.52

### Patch Changes

- Updated dependencies

## 16.2.51

### Patch Changes

- Updated dependencies

## 16.2.50

### Patch Changes

- Updated dependencies

## 16.2.49

### Patch Changes

- Updated dependencies

## 16.2.48

### Patch Changes

- Updated dependencies

## 16.2.47

### Patch Changes

- Updated dependencies

## 16.2.46

### Patch Changes

- Updated dependencies

## 16.2.45

### Patch Changes

- Updated dependencies

## 16.2.44

### Patch Changes

- Updated dependencies

## 16.2.43

### Patch Changes

- Updated dependencies

## 16.2.42

### Patch Changes

- Updated dependencies

## 16.2.41

### Patch Changes

- Updated dependencies

## 16.2.40

### Patch Changes

- Updated dependencies

## 16.2.39

### Patch Changes

- Updated dependencies

## 16.2.38

### Patch Changes

- Updated dependencies

## 16.2.37

### Patch Changes

- Updated dependencies

## 16.2.36

### Patch Changes

- Updated dependencies

## 16.2.35

### Patch Changes

- Updated dependencies

## 16.2.34

### Patch Changes

- Updated dependencies

## 16.2.33

### Patch Changes

- Updated dependencies

## 16.2.32

### Patch Changes

- Updated dependencies

## 16.2.31

### Patch Changes

- Updated dependencies

## 16.2.30

### Patch Changes

- Updated dependencies

## 16.2.29

### Patch Changes

- Updated dependencies

## 16.2.28

### Patch Changes

- Updated dependencies

## 16.2.27

### Patch Changes

- Updated dependencies

## 16.2.26

### Patch Changes

- Updated dependencies

## 16.2.25

### Patch Changes

- Updated dependencies

## 16.2.24

### Patch Changes

- Updated dependencies

## 16.2.23

### Patch Changes

- Updated dependencies

## 16.2.22

### Patch Changes

- Updated dependencies

## 16.2.21

### Patch Changes

- Updated dependencies

## 16.2.20

### Patch Changes

- Updated dependencies

## 16.2.19

### Patch Changes

- Updated dependencies

## 16.2.18

### Patch Changes

- Updated dependencies

## 16.2.17

### Patch Changes

- Updated dependencies

## 16.2.16

### Patch Changes

- Updated dependencies

## 16.2.15

### Patch Changes

- Updated dependencies

## 16.2.14

### Patch Changes

- Updated dependencies

## 16.2.13

### Patch Changes

- Updated dependencies

## 16.2.12

### Patch Changes

- Updated dependencies

## 16.2.11

### Patch Changes

- Updated dependencies

## 16.2.10

### Patch Changes

- Updated dependencies

## 16.2.9

### Patch Changes

- Updated dependencies

## 16.2.8

### Patch Changes

- Updated dependencies

## 16.2.7

### Patch Changes

- Updated dependencies

## 16.2.6

### Patch Changes

- Updated dependencies

## 16.2.5

### Patch Changes

- Updated dependencies

## 16.2.4

### Patch Changes

- Updated dependencies

## 16.2.3

### Patch Changes

- Updated dependencies

## 16.2.2

### Patch Changes

- Updated dependencies

## 16.2.1

### Patch Changes

- Updated dependencies

## 16.2.0

### Minor Changes

- [`3a77f9a4e4d20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a77f9a4e4d20) -
  Include intended generated entrypoints in published packages

### Patch Changes

- Updated dependencies

## 16.1.215

### Patch Changes

- Updated dependencies

## 16.1.214

### Patch Changes

- Updated dependencies

## 16.1.213

### Patch Changes

- Updated dependencies

## 16.1.212

### Patch Changes

- Updated dependencies

## 16.1.211

### Patch Changes

- Updated dependencies

## 16.1.210

### Patch Changes

- Updated dependencies

## 16.1.209

### Patch Changes

- Updated dependencies

## 16.1.208

### Patch Changes

- Updated dependencies

## 16.1.207

### Patch Changes

- Updated dependencies

## 16.1.206

### Patch Changes

- Updated dependencies

## 16.1.205

### Patch Changes

- Updated dependencies

## 16.1.204

### Patch Changes

- Updated dependencies

## 16.1.203

### Patch Changes

- Updated dependencies

## 16.1.202

### Patch Changes

- Updated dependencies

## 16.1.201

### Patch Changes

- Updated dependencies

## 16.1.200

### Patch Changes

- Updated dependencies

## 16.1.199

### Patch Changes

- Updated dependencies

## 16.1.198

### Patch Changes

- Updated dependencies

## 16.1.197

### Patch Changes

- Updated dependencies

## 16.1.196

### Patch Changes

- Updated dependencies

## 16.1.195

### Patch Changes

- Updated dependencies

## 16.1.194

### Patch Changes

- Updated dependencies

## 16.1.193

### Patch Changes

- Updated dependencies

## 16.1.192

### Patch Changes

- Updated dependencies

## 16.1.191

### Patch Changes

- Updated dependencies

## 16.1.190

### Patch Changes

- Updated dependencies

## 16.1.189

### Patch Changes

- Updated dependencies

## 16.1.188

### Patch Changes

- Updated dependencies

## 16.1.187

### Patch Changes

- Updated dependencies

## 16.1.186

### Patch Changes

- Updated dependencies

## 16.1.185

### Patch Changes

- Updated dependencies

## 16.1.184

### Patch Changes

- Updated dependencies

## 16.1.183

### Patch Changes

- Updated dependencies

## 16.1.182

### Patch Changes

- Updated dependencies

## 16.1.181

### Patch Changes

- Updated dependencies

## 16.1.180

### Patch Changes

- Updated dependencies

## 16.1.179

### Patch Changes

- Updated dependencies

## 16.1.178

### Patch Changes

- Updated dependencies

## 16.1.177

### Patch Changes

- Updated dependencies

## 16.1.176

### Patch Changes

- Updated dependencies

## 16.1.175

### Patch Changes

- Updated dependencies

## 16.1.174

### Patch Changes

- Updated dependencies

## 16.1.173

### Patch Changes

- Updated dependencies

## 16.1.172

### Patch Changes

- Updated dependencies

## 16.1.171

### Patch Changes

- Updated dependencies

## 16.1.170

### Patch Changes

- Updated dependencies

## 16.1.169

### Patch Changes

- Updated dependencies

## 16.1.168

### Patch Changes

- Updated dependencies

## 16.1.167

### Patch Changes

- Updated dependencies

## 16.1.166

### Patch Changes

- Updated dependencies

## 16.1.165

### Patch Changes

- Updated dependencies

## 16.1.164

### Patch Changes

- Updated dependencies

## 16.1.163

### Patch Changes

- Updated dependencies

## 16.1.162

### Patch Changes

- Updated dependencies

## 16.1.161

### Patch Changes

- Updated dependencies

## 16.1.160

### Patch Changes

- Updated dependencies

## 16.1.159

### Patch Changes

- Updated dependencies

## 16.1.158

### Patch Changes

- Updated dependencies

## 16.1.157

### Patch Changes

- Updated dependencies

## 16.1.156

### Patch Changes

- Updated dependencies

## 16.1.155

### Patch Changes

- Updated dependencies

## 16.1.154

### Patch Changes

- Updated dependencies

## 16.1.153

### Patch Changes

- Updated dependencies

## 16.1.152

### Patch Changes

- Updated dependencies

## 16.1.151

### Patch Changes

- Updated dependencies

## 16.1.150

### Patch Changes

- Updated dependencies

## 16.1.149

### Patch Changes

- Updated dependencies

## 16.1.148

### Patch Changes

- Updated dependencies

## 16.1.147

### Patch Changes

- Updated dependencies

## 16.1.146

### Patch Changes

- Updated dependencies

## 16.1.145

### Patch Changes

- Updated dependencies

## 16.1.144

### Patch Changes

- Updated dependencies

## 16.1.143

### Patch Changes

- Updated dependencies

## 16.1.142

### Patch Changes

- Updated dependencies

## 16.1.141

### Patch Changes

- Updated dependencies

## 16.1.140

### Patch Changes

- Updated dependencies

## 16.1.139

### Patch Changes

- Updated dependencies

## 16.1.138

### Patch Changes

- Updated dependencies

## 16.1.137

### Patch Changes

- Updated dependencies

## 16.1.136

### Patch Changes

- Updated dependencies

## 16.1.135

### Patch Changes

- Updated dependencies

## 16.1.134

### Patch Changes

- Updated dependencies

## 16.1.133

### Patch Changes

- Updated dependencies

## 16.1.132

### Patch Changes

- Updated dependencies

## 16.1.131

### Patch Changes

- Updated dependencies

## 16.1.130

### Patch Changes

- Updated dependencies

## 16.1.129

### Patch Changes

- Updated dependencies

## 16.1.128

### Patch Changes

- Updated dependencies

## 16.1.127

### Patch Changes

- Updated dependencies

## 16.1.126

### Patch Changes

- Updated dependencies

## 16.1.125

### Patch Changes

- Updated dependencies

## 16.1.124

### Patch Changes

- Updated dependencies

## 16.1.123

### Patch Changes

- Updated dependencies

## 16.1.122

### Patch Changes

- Updated dependencies

## 16.1.121

### Patch Changes

- Updated dependencies

## 16.1.120

### Patch Changes

- Updated dependencies

## 16.1.119

### Patch Changes

- Updated dependencies

## 16.1.118

### Patch Changes

- Updated dependencies

## 16.1.117

### Patch Changes

- Updated dependencies

## 16.1.116

### Patch Changes

- Updated dependencies

## 16.1.115

### Patch Changes

- Updated dependencies

## 16.1.114

### Patch Changes

- Updated dependencies

## 16.1.113

### Patch Changes

- Updated dependencies

## 16.1.112

### Patch Changes

- Updated dependencies

## 16.1.111

### Patch Changes

- Updated dependencies

## 16.1.110

### Patch Changes

- Updated dependencies

## 16.1.109

### Patch Changes

- Updated dependencies

## 16.1.108

### Patch Changes

- Updated dependencies

## 16.1.107

### Patch Changes

- Updated dependencies

## 16.1.106

### Patch Changes

- Updated dependencies

## 16.1.105

### Patch Changes

- Updated dependencies

## 16.1.104

### Patch Changes

- Updated dependencies

## 16.1.103

### Patch Changes

- Updated dependencies

## 16.1.102

### Patch Changes

- Updated dependencies

## 16.1.101

### Patch Changes

- Updated dependencies

## 16.1.100

### Patch Changes

- Updated dependencies

## 16.1.99

### Patch Changes

- Updated dependencies

## 16.1.98

### Patch Changes

- Updated dependencies

## 16.1.97

### Patch Changes

- Updated dependencies

## 16.1.96

### Patch Changes

- Updated dependencies

## 16.1.95

### Patch Changes

- Updated dependencies

## 16.1.94

### Patch Changes

- Updated dependencies

## 16.1.93

### Patch Changes

- Updated dependencies

## 16.1.92

### Patch Changes

- Updated dependencies

## 16.1.91

### Patch Changes

- Updated dependencies

## 16.1.90

### Patch Changes

- Updated dependencies

## 16.1.89

### Patch Changes

- Updated dependencies

## 16.1.88

### Patch Changes

- Updated dependencies

## 16.1.87

### Patch Changes

- Updated dependencies

## 16.1.86

### Patch Changes

- Updated dependencies

## 16.1.85

### Patch Changes

- Updated dependencies

## 16.1.84

### Patch Changes

- Updated dependencies

## 16.1.83

### Patch Changes

- Updated dependencies

## 16.1.82

### Patch Changes

- Updated dependencies

## 16.1.81

### Patch Changes

- Updated dependencies

## 16.1.80

### Patch Changes

- Updated dependencies

## 16.1.79

### Patch Changes

- Updated dependencies

## 16.1.78

### Patch Changes

- Updated dependencies

## 16.1.77

### Patch Changes

- Updated dependencies

## 16.1.76

### Patch Changes

- Updated dependencies

## 16.1.75

### Patch Changes

- Updated dependencies

## 16.1.74

### Patch Changes

- Updated dependencies

## 16.1.73

### Patch Changes

- Updated dependencies

## 16.1.72

### Patch Changes

- Updated dependencies

## 16.1.71

### Patch Changes

- Updated dependencies

## 16.1.70

### Patch Changes

- Updated dependencies

## 16.1.69

### Patch Changes

- Updated dependencies

## 16.1.68

### Patch Changes

- Updated dependencies

## 16.1.67

### Patch Changes

- Updated dependencies

## 16.1.66

### Patch Changes

- Updated dependencies

## 16.1.65

### Patch Changes

- Updated dependencies

## 16.1.64

### Patch Changes

- Updated dependencies

## 16.1.63

### Patch Changes

- Updated dependencies

## 16.1.62

### Patch Changes

- Updated dependencies

## 16.1.61

### Patch Changes

- Updated dependencies

## 16.1.60

### Patch Changes

- Updated dependencies

## 16.1.59

### Patch Changes

- Updated dependencies

## 16.1.58

### Patch Changes

- Updated dependencies

## 16.1.57

### Patch Changes

- Updated dependencies

## 16.1.56

### Patch Changes

- Updated dependencies

## 16.1.55

### Patch Changes

- Updated dependencies

## 16.1.54

### Patch Changes

- Updated dependencies

## 16.1.53

### Patch Changes

- Updated dependencies

## 16.1.52

### Patch Changes

- Updated dependencies

## 16.1.51

### Patch Changes

- Updated dependencies

## 16.1.50

### Patch Changes

- Updated dependencies

## 16.1.49

### Patch Changes

- Updated dependencies

## 16.1.48

### Patch Changes

- Updated dependencies

## 16.1.47

### Patch Changes

- Updated dependencies

## 16.1.46

### Patch Changes

- Updated dependencies

## 16.1.45

### Patch Changes

- Updated dependencies

## 16.1.44

### Patch Changes

- Updated dependencies

## 16.1.43

### Patch Changes

- Updated dependencies

## 16.1.42

### Patch Changes

- Updated dependencies

## 16.1.41

### Patch Changes

- Updated dependencies

## 16.1.40

### Patch Changes

- Updated dependencies

## 16.1.39

### Patch Changes

- Updated dependencies

## 16.1.38

### Patch Changes

- Updated dependencies

## 16.1.37

### Patch Changes

- Updated dependencies

## 16.1.36

### Patch Changes

- Updated dependencies

## 16.1.35

### Patch Changes

- Updated dependencies

## 16.1.34

### Patch Changes

- Updated dependencies

## 16.1.33

### Patch Changes

- Updated dependencies

## 16.1.32

### Patch Changes

- Updated dependencies

## 16.1.31

### Patch Changes

- Updated dependencies

## 16.1.30

### Patch Changes

- Updated dependencies

## 16.1.29

### Patch Changes

- Updated dependencies

## 16.1.28

### Patch Changes

- Updated dependencies

## 16.1.27

### Patch Changes

- Updated dependencies

## 16.1.26

### Patch Changes

- Updated dependencies

## 16.1.25

### Patch Changes

- Updated dependencies

## 16.1.24

### Patch Changes

- Updated dependencies

## 16.1.23

### Patch Changes

- Updated dependencies

## 16.1.22

### Patch Changes

- Updated dependencies

## 16.1.21

### Patch Changes

- Updated dependencies

## 16.1.20

### Patch Changes

- Updated dependencies

## 16.1.19

### Patch Changes

- Updated dependencies

## 16.1.18

### Patch Changes

- Updated dependencies

## 16.1.17

### Patch Changes

- Updated dependencies

## 16.1.16

### Patch Changes

- Updated dependencies

## 16.1.15

### Patch Changes

- Updated dependencies

## 16.1.14

### Patch Changes

- Updated dependencies

## 16.1.13

### Patch Changes

- Updated dependencies

## 16.1.12

### Patch Changes

- Updated dependencies

## 16.1.11

### Patch Changes

- Updated dependencies

## 16.1.10

### Patch Changes

- Updated dependencies

## 16.1.9

### Patch Changes

- Updated dependencies

## 16.1.8

### Patch Changes

- Updated dependencies

## 16.1.7

### Patch Changes

- Updated dependencies

## 16.1.6

### Patch Changes

- Updated dependencies

## 16.1.5

### Patch Changes

- Updated dependencies

## 16.1.4

### Patch Changes

- Updated dependencies

## 16.1.3

### Patch Changes

- Updated dependencies

## 16.1.2

### Patch Changes

- Updated dependencies

## 16.1.1

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [`40071c3a1e51d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40071c3a1e51d) -
  Add the interactivity plugin package and register it in the Confluence full page presets behind
  the platform_editor_editor_interactivity experiment. The plugin is a stub for now — it collects
  nothing.

### Patch Changes

- Updated dependencies

## 16.0.0

### Major Changes

- [`94ddcfaca6b5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ddcfaca6b5d) -
  Improve client-only contextual typeahead confidence and responsiveness, and extend it to bigram
  and phrase completions.

  All of this ships inside the autocomplete plugin, which is only ever added to a preset behind an
  experiment that defaults to off: `platform_editor_ai_autocomplete_rovo_chat_editor` for Rovo chat,
  with a Confluence `productKey` check ahead of the read, and
  `platform_editor_ai_autocomplete_conf_comments` for Confluence comments. The on-device model path
  these changes concentrate on is additionally behind
  `platform_editor_ai_autocomplete_conf_local_setup`, which selects the slow-lane client. With those
  experiments off the plugin is never constructed, so nothing here runs.

  **Confidence.** Candidates competing at the same word boundary are normalised into a posterior
  over that shortlist, so a suggestion's confidence is the share of probability mass the model puts
  on it rather than its distance from whichever candidate happens to lead. The comparison is made on
  each surface's sequence log-likelihood rather than its per-token mean, which is not comparable
  across surfaces of different token counts. A shortlist is normalised over its minimal members
  only, so a surface and its own extension are no longer double-counted. A surface must additionally
  clear an absolute plausibility floor, anchored at the uniform distribution over the model's
  49,152-token vocabulary (about -10.8 nats) rather than read off a histogram, hold a clear lead
  over the runner-up, and come from a shortlist that offered a real alternative. Completions shorter
  than three characters are no longer offered, and multi-word terms are held to the same
  previous-word grammar transition as single words.

  **Responsiveness.** Candidate work starts at two typed characters while ghost text stays gated at
  three and must arrive within a 100 ms decision window. Queued scoring work is drained in an order
  that keeps the engine's decoded sequence alive, so continuing a prefix costs a single decode step
  instead of a full prompt prefill, and work no live decision would accept is discarded rather than
  run. Contexts keep their prefilled model state until 128 are resident rather than 32, which stops
  contexts being evicted while still in use. Once displayed, a ghost is an immutable snapshot shared
  by rendering, Tab insertion, analytics and cooldown, so a later model result cannot make the
  visible completion disagree with the inserted one.

  **Per-keystroke cost.** One keystroke runs `predict()` several times — once when the decision
  opens and again for each async evidence signal that lands inside the budget — and only the
  evidence differs between those runs. Trie recall and the canonical context derived per candidate
  are computed once and reused across them, invalidated when an artifact load changes what the tries
  can return. Within one derivation the position-dependent half of a candidate's context is shared
  by every candidate starting at the same offset, rather than being rebuilt a couple of hundred
  times. A distribution's log-partition is memoised per logits buffer, since it does not depend on
  the token being scored and the two full-vocabulary passes behind it previously ran once per
  candidate for an answer that could not change. None of this changes which suggestion is chosen.

  **Multi-word completions.** Bigrams and phrases are surfaced from a first-word or in-progress
  window, frequency is normalised per term type, and selection runs a per-type precision floor
  followed by expected-value arbitration, so the longest confident unit wins and a shaky long unit
  self-demotes to a safer shorter one. Phrases surface only once the on-device continuation LM has
  vouched for them. A whole-surface repetition guard and a post-accept cooldown together prevent
  echoes such as `end to end` becoming `end to end to end`.

  **Artifacts.** `bigrams.json`, `phrases.json` and `phrase-continuation-tokens.json` are resolved
  from the artifacts manifest alongside the vocabulary and grammar payloads, so they are served from
  the CDN rather than bundled. Each is fetched independently, so an unpublished payload disables
  only its own term type. Every artifact is shape-checked as it downloads, failing at the boundary
  naming the artifact rather than degrading later into an empty trie.

  **Diagnostics.** Debug output is unified under a single `[CTC]` namespace behind
  `__atlCtcDebug__.enable()`, with one collapsed group per keystroke and an opt-in verbose level for
  the scored candidate table. All informational console output is routed behind the flag.

  **Breaking change.** `@atlaskit/editor-plugin-autocomplete` no longer exposes its pm-plugin
  modules as subpaths. The `./src/pm-plugins/autocomplete-plugin`,
  `./src/pm-plugins/slow-lane-client` and `./src/pm-plugins/text-predictor` entry points are
  removed, along with the `CANONICAL_FIX__DO_NOT_USE_ME_A`, `_B` and `_C` subpaths that exposed the
  same three modules in raw form. The matching `./autocomplete/*` re-export wrappers in
  `@atlaskit/editor-plugins` are removed too. No product consumed any of them; they were reachable
  only from this plugin's own test package and the generated aggregator.

  Removing both sets together is deliberate. The curated subpaths were named after real file paths,
  so each one shadowed the module it wrapped and left two files claiming the same bundler canonical
  id — which is what the `CANONICAL_FIX` subpaths existed to disambiguate. Keeping either set alone
  reintroduces the collision. With both gone, nothing shadows a source path, and because the
  wrappers mirrored the raw modules under an exact export-parity test, `@atlaskit/editor-plugins` is
  no longer coupled to this plugin's internal module layout. `./autocompletePlugin` and
  `./autocompletePluginType` are unaffected.

### Patch Changes

- Updated dependencies

## 15.0.49

### Patch Changes

- Updated dependencies

## 15.0.48

### Patch Changes

- Updated dependencies

## 15.0.47

### Patch Changes

- Updated dependencies

## 15.0.46

### Patch Changes

- Updated dependencies

## 15.0.45

### Patch Changes

- Updated dependencies

## 15.0.44

### Patch Changes

- Updated dependencies

## 15.0.43

### Patch Changes

- Updated dependencies

## 15.0.42

### Patch Changes

- Updated dependencies

## 15.0.41

### Patch Changes

- Updated dependencies

## 15.0.40

### Patch Changes

- Updated dependencies

## 15.0.39

### Patch Changes

- Updated dependencies

## 15.0.38

### Patch Changes

- Updated dependencies

## 15.0.37

### Patch Changes

- Updated dependencies

## 15.0.36

### Patch Changes

- Updated dependencies

## 15.0.35

### Patch Changes

- Updated dependencies

## 15.0.34

### Patch Changes

- Updated dependencies

## 15.0.33

### Patch Changes

- Updated dependencies

## 15.0.32

### Patch Changes

- Updated dependencies

## 15.0.31

### Patch Changes

- Updated dependencies

## 15.0.30

### Patch Changes

- Updated dependencies

## 15.0.29

### Patch Changes

- Updated dependencies

## 15.0.28

### Patch Changes

- Updated dependencies

## 15.0.27

### Patch Changes

- Updated dependencies

## 15.0.26

### Patch Changes

- Updated dependencies

## 15.0.25

### Patch Changes

- Updated dependencies

## 15.0.24

### Patch Changes

- Updated dependencies

## 15.0.23

### Patch Changes

- [`42931028bd815`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42931028bd815) -
  [FFCLEANUP-138148] clean up experiment `platform_editor_find_and_replace_improvements`
- Updated dependencies

## 15.0.22

### Patch Changes

- Updated dependencies

## 15.0.21

### Patch Changes

- [`e8deaf0aa0506`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8deaf0aa0506) -
  Add the block collapse editor plugin package scaffold.
- Updated dependencies

## 15.0.20

### Patch Changes

- Updated dependencies

## 15.0.19

### Patch Changes

- Updated dependencies

## 15.0.18

### Patch Changes

- Updated dependencies

## 15.0.17

### Patch Changes

- Updated dependencies

## 15.0.16

### Patch Changes

- Updated dependencies

## 15.0.15

### Patch Changes

- Updated dependencies

## 15.0.14

### Patch Changes

- Updated dependencies

## 15.0.13

### Patch Changes

- Updated dependencies

## 15.0.12

### Patch Changes

- Updated dependencies

## 15.0.11

### Patch Changes

- Updated dependencies

## 15.0.10

### Patch Changes

- Updated dependencies

## 15.0.9

### Patch Changes

- Updated dependencies

## 15.0.8

### Patch Changes

- Updated dependencies

## 15.0.7

### Patch Changes

- Updated dependencies

## 15.0.6

### Patch Changes

- Updated dependencies

## 15.0.5

### Patch Changes

- Updated dependencies

## 15.0.4

### Patch Changes

- Updated dependencies

## 15.0.3

### Patch Changes

- Updated dependencies

## 15.0.2

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- Updated dependencies

## 15.0.0

### Major Changes

- [`4cc8b22d77107`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cc8b22d77107) -
  Remove the legacy JavaScript shadow logic (observer, sentinel elements, and supporting styles)
  which was no longer in use.

  ### What has changed

  Removes the following public APIs, even though they no longer represented elements rendered by the
  editor:
  - `@atlaskit/editor-plugin-table` (also re-exported by `@atlaskit/editor-plugins`):
    - `ShadowEvent`
    - `TableCssClassName.TABLE_LEFT_SHADOW`
    - `TableCssClassName.TABLE_RIGHT_SHADOW`
    - `TableCssClassName.TABLE_SHADOW_SENTINEL_LEFT`
    - `TableCssClassName.TABLE_SHADOW_SENTINEL_RIGHT`
    - `TableCssClassName.TABLE_STICKY_SHADOW`
  - `@atlaskit/editor-common`:
    - `TableSharedCssClassName.TABLE_LEFT_SHADOW`
    - `TableSharedCssClassName.TABLE_RIGHT_SHADOW`
    - `TableSharedCssClassName.TABLE_SHADOW_SENTINEL_LEFT`
    - `TableSharedCssClassName.TABLE_SHADOW_SENTINEL_RIGHT`
    - `TableSharedCssClassName.TABLE_STICKY_SHADOW`

### Patch Changes

- Updated dependencies

## 14.3.13

### Patch Changes

- Updated dependencies

## 14.3.12

### Patch Changes

- Updated dependencies

## 14.3.11

### Patch Changes

- Updated dependencies

## 14.3.10

### Patch Changes

- Updated dependencies

## 14.3.9

### Patch Changes

- Updated dependencies

## 14.3.8

### Patch Changes

- Updated dependencies

## 14.3.7

### Patch Changes

- Updated dependencies

## 14.3.6

### Patch Changes

- Updated dependencies

## 14.3.5

### Patch Changes

- Updated dependencies

## 14.3.4

### Patch Changes

- Updated dependencies

## 14.3.3

### Patch Changes

- Updated dependencies

## 14.3.2

### Patch Changes

- Updated dependencies

## 14.3.1

### Patch Changes

- Updated dependencies

## 14.3.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 14.2.1

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [`e8998a7218347`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8998a7218347) -
  Exposes editor plugin entry points through the `@atlaskit/editor-plugins` facade and regenerate
  the corresponding wrappers and export-parity tests.

### Patch Changes

- Updated dependencies

## 14.1.85

### Patch Changes

- Updated dependencies

## 14.1.84

### Patch Changes

- Updated dependencies

## 14.1.83

### Patch Changes

- Updated dependencies

## 14.1.82

### Patch Changes

- Updated dependencies

## 14.1.81

### Patch Changes

- Updated dependencies

## 14.1.80

### Patch Changes

- Updated dependencies

## 14.1.79

### Patch Changes

- Updated dependencies

## 14.1.78

### Patch Changes

- Updated dependencies

## 14.1.77

### Patch Changes

- Updated dependencies

## 14.1.76

### Patch Changes

- Updated dependencies

## 14.1.75

### Patch Changes

- Updated dependencies

## 14.1.74

### Patch Changes

- Updated dependencies

## 14.1.73

### Patch Changes

- Updated dependencies

## 14.1.72

### Patch Changes

- Updated dependencies

## 14.1.71

### Patch Changes

- Updated dependencies

## 14.1.70

### Patch Changes

- Updated dependencies

## 14.1.69

### Patch Changes

- Updated dependencies

## 14.1.68

### Patch Changes

- Updated dependencies

## 14.1.67

### Patch Changes

- Updated dependencies

## 14.1.66

### Patch Changes

- Updated dependencies

## 14.1.65

### Patch Changes

- Updated dependencies

## 14.1.64

### Patch Changes

- Updated dependencies

## 14.1.63

### Patch Changes

- Updated dependencies

## 14.1.62

### Patch Changes

- Updated dependencies

## 14.1.61

### Patch Changes

- Updated dependencies

## 14.1.60

### Patch Changes

- Updated dependencies

## 14.1.59

### Patch Changes

- Updated dependencies

## 14.1.58

### Patch Changes

- Updated dependencies

## 14.1.57

### Patch Changes

- Updated dependencies

## 14.1.56

### Patch Changes

- Updated dependencies

## 14.1.55

### Patch Changes

- Updated dependencies

## 14.1.54

### Patch Changes

- Updated dependencies

## 14.1.53

### Patch Changes

- Updated dependencies

## 14.1.52

### Patch Changes

- Updated dependencies

## 14.1.51

### Patch Changes

- Updated dependencies

## 14.1.50

### Patch Changes

- Updated dependencies

## 14.1.49

### Patch Changes

- Updated dependencies

## 14.1.48

### Patch Changes

- Updated dependencies

## 14.1.47

### Patch Changes

- Updated dependencies

## 14.1.46

### Patch Changes

- Updated dependencies

## 14.1.45

### Patch Changes

- Updated dependencies

## 14.1.44

### Patch Changes

- Updated dependencies

## 14.1.43

### Patch Changes

- Updated dependencies

## 14.1.42

### Patch Changes

- Updated dependencies

## 14.1.41

### Patch Changes

- Updated dependencies

## 14.1.40

### Patch Changes

- Updated dependencies

## 14.1.39

### Patch Changes

- Updated dependencies

## 14.1.38

### Patch Changes

- Updated dependencies

## 14.1.37

### Patch Changes

- Updated dependencies

## 14.1.36

### Patch Changes

- Updated dependencies

## 14.1.35

### Patch Changes

- Updated dependencies

## 14.1.34

### Patch Changes

- Updated dependencies

## 14.1.33

### Patch Changes

- Updated dependencies

## 14.1.32

### Patch Changes

- Updated dependencies

## 14.1.31

### Patch Changes

- Updated dependencies

## 14.1.30

### Patch Changes

- Updated dependencies

## 14.1.29

### Patch Changes

- Updated dependencies

## 14.1.28

### Patch Changes

- Updated dependencies

## 14.1.27

### Patch Changes

- Updated dependencies

## 14.1.26

### Patch Changes

- Updated dependencies

## 14.1.25

### Patch Changes

- Updated dependencies

## 14.1.24

### Patch Changes

- Updated dependencies

## 14.1.23

### Patch Changes

- Updated dependencies

## 14.1.22

### Patch Changes

- Updated dependencies

## 14.1.21

### Patch Changes

- Updated dependencies

## 14.1.20

### Patch Changes

- Updated dependencies

## 14.1.19

### Patch Changes

- Updated dependencies

## 14.1.18

### Patch Changes

- Updated dependencies

## 14.1.17

### Patch Changes

- Updated dependencies

## 14.1.16

### Patch Changes

- Updated dependencies

## 14.1.15

### Patch Changes

- Updated dependencies

## 14.1.14

### Patch Changes

- Updated dependencies

## 14.1.13

### Patch Changes

- Updated dependencies

## 14.1.12

### Patch Changes

- Updated dependencies

## 14.1.11

### Patch Changes

- Updated dependencies

## 14.1.10

### Patch Changes

- Updated dependencies

## 14.1.9

### Patch Changes

- Updated dependencies

## 14.1.8

### Patch Changes

- Updated dependencies

## 14.1.7

### Patch Changes

- Updated dependencies

## 14.1.6

### Patch Changes

- Updated dependencies

## 14.1.5

### Patch Changes

- Updated dependencies

## 14.1.4

### Patch Changes

- Updated dependencies

## 14.1.3

### Patch Changes

- Updated dependencies

## 14.1.2

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 14.0.71

### Patch Changes

- Updated dependencies

## 14.0.70

### Patch Changes

- Updated dependencies

## 14.0.69

### Patch Changes

- Updated dependencies

## 14.0.68

### Patch Changes

- Updated dependencies

## 14.0.67

### Patch Changes

- Updated dependencies

## 14.0.66

### Patch Changes

- Updated dependencies

## 14.0.65

### Patch Changes

- Updated dependencies

## 14.0.64

### Patch Changes

- Updated dependencies

## 14.0.63

### Patch Changes

- Updated dependencies

## 14.0.62

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule
- Updated dependencies

## 14.0.61

### Patch Changes

- Updated dependencies

## 14.0.60

### Patch Changes

- Updated dependencies

## 14.0.59

### Patch Changes

- Updated dependencies

## 14.0.58

### Patch Changes

- Updated dependencies

## 14.0.57

### Patch Changes

- Updated dependencies

## 14.0.56

### Patch Changes

- Updated dependencies

## 14.0.55

### Patch Changes

- Updated dependencies

## 14.0.54

### Patch Changes

- Updated dependencies

## 14.0.53

### Patch Changes

- Updated dependencies

## 14.0.52

### Patch Changes

- Updated dependencies

## 14.0.51

### Patch Changes

- Updated dependencies

## 14.0.50

### Patch Changes

- Updated dependencies

## 14.0.49

### Patch Changes

- Updated dependencies

## 14.0.48

### Patch Changes

- Updated dependencies

## 14.0.47

### Patch Changes

- Updated dependencies

## 14.0.46

### Patch Changes

- Updated dependencies

## 14.0.45

### Patch Changes

- Updated dependencies

## 14.0.44

### Patch Changes

- Updated dependencies

## 14.0.43

### Patch Changes

- Updated dependencies

## 14.0.42

### Patch Changes

- Updated dependencies

## 14.0.41

### Patch Changes

- Updated dependencies

## 14.0.40

### Patch Changes

- Updated dependencies

## 14.0.39

### Patch Changes

- Updated dependencies

## 14.0.38

### Patch Changes

- Updated dependencies

## 14.0.37

### Patch Changes

- Updated dependencies

## 14.0.36

### Patch Changes

- Updated dependencies

## 14.0.35

### Patch Changes

- Updated dependencies

## 14.0.34

### Patch Changes

- Updated dependencies

## 14.0.33

### Patch Changes

- Updated dependencies

## 14.0.32

### Patch Changes

- Updated dependencies

## 14.0.31

### Patch Changes

- Updated dependencies

## 14.0.30

### Patch Changes

- Updated dependencies

## 14.0.29

### Patch Changes

- Updated dependencies

## 14.0.28

### Patch Changes

- Updated dependencies

## 14.0.27

### Patch Changes

- Updated dependencies

## 14.0.26

### Patch Changes

- Updated dependencies

## 14.0.25

### Patch Changes

- Updated dependencies

## 14.0.24

### Patch Changes

- Updated dependencies

## 14.0.23

### Patch Changes

- Updated dependencies

## 14.0.22

### Patch Changes

- Updated dependencies

## 14.0.21

### Patch Changes

- Updated dependencies

## 14.0.20

### Patch Changes

- Updated dependencies

## 14.0.19

### Patch Changes

- Updated dependencies

## 14.0.18

### Patch Changes

- Updated dependencies

## 14.0.17

### Patch Changes

- Updated dependencies

## 14.0.16

### Patch Changes

- Updated dependencies

## 14.0.15

### Patch Changes

- Updated dependencies

## 14.0.14

### Patch Changes

- Updated dependencies

## 14.0.13

### Patch Changes

- Updated dependencies

## 14.0.12

### Patch Changes

- Updated dependencies

## 14.0.11

### Patch Changes

- Updated dependencies

## 14.0.10

### Patch Changes

- Updated dependencies

## 14.0.9

### Patch Changes

- Updated dependencies

## 14.0.8

### Patch Changes

- Updated dependencies

## 14.0.7

### Patch Changes

- Updated dependencies

## 14.0.6

### Patch Changes

- Updated dependencies

## 14.0.5

### Patch Changes

- Updated dependencies

## 14.0.4

### Patch Changes

- Updated dependencies

## 14.0.3

### Patch Changes

- Updated dependencies

## 14.0.2

### Patch Changes

- Updated dependencies

## 14.0.1

### Patch Changes

- Updated dependencies

## 14.0.0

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

## 13.1.171

### Patch Changes

- Updated dependencies

## 13.1.170

### Patch Changes

- Updated dependencies

## 13.1.169

### Patch Changes

- Updated dependencies

## 13.1.168

### Patch Changes

- Updated dependencies

## 13.1.167

### Patch Changes

- Updated dependencies

## 13.1.166

### Patch Changes

- Updated dependencies

## 13.1.165

### Patch Changes

- Updated dependencies

## 13.1.164

### Patch Changes

- Updated dependencies

## 13.1.163

### Patch Changes

- Updated dependencies

## 13.1.162

### Patch Changes

- Updated dependencies

## 13.1.161

### Patch Changes

- Updated dependencies

## 13.1.160

### Patch Changes

- Updated dependencies

## 13.1.159

### Patch Changes

- Updated dependencies

## 13.1.158

### Patch Changes

- Updated dependencies

## 13.1.157

### Patch Changes

- Updated dependencies

## 13.1.156

### Patch Changes

- Updated dependencies

## 13.1.155

### Patch Changes

- Updated dependencies

## 13.1.154

### Patch Changes

- Updated dependencies

## 13.1.153

### Patch Changes

- Updated dependencies

## 13.1.152

### Patch Changes

- Updated dependencies

## 13.1.151

### Patch Changes

- Updated dependencies

## 13.1.150

### Patch Changes

- Updated dependencies

## 13.1.149

### Patch Changes

- Updated dependencies

## 13.1.148

### Patch Changes

- Updated dependencies

## 13.1.147

### Patch Changes

- Updated dependencies

## 13.1.146

### Patch Changes

- Updated dependencies

## 13.1.145

### Patch Changes

- Updated dependencies

## 13.1.144

### Patch Changes

- Updated dependencies

## 13.1.143

### Patch Changes

- Updated dependencies

## 13.1.142

### Patch Changes

- Updated dependencies

## 13.1.141

### Patch Changes

- Updated dependencies

## 13.1.140

### Patch Changes

- Updated dependencies

## 13.1.139

### Patch Changes

- Updated dependencies

## 13.1.138

### Patch Changes

- Updated dependencies

## 13.1.137

### Patch Changes

- Updated dependencies

## 13.1.136

### Patch Changes

- Updated dependencies

## 13.1.135

### Patch Changes

- Updated dependencies

## 13.1.134

### Patch Changes

- Updated dependencies

## 13.1.133

### Patch Changes

- Updated dependencies

## 13.1.132

### Patch Changes

- Updated dependencies

## 13.1.131

### Patch Changes

- Updated dependencies

## 13.1.130

### Patch Changes

- Updated dependencies

## 13.1.129

### Patch Changes

- Updated dependencies

## 13.1.128

### Patch Changes

- Updated dependencies

## 13.1.127

### Patch Changes

- Updated dependencies

## 13.1.126

### Patch Changes

- Updated dependencies

## 13.1.125

### Patch Changes

- Updated dependencies

## 13.1.124

### Patch Changes

- Updated dependencies

## 13.1.123

### Patch Changes

- Updated dependencies

## 13.1.122

### Patch Changes

- Updated dependencies

## 13.1.121

### Patch Changes

- Updated dependencies

## 13.1.120

### Patch Changes

- Updated dependencies

## 13.1.119

### Patch Changes

- Updated dependencies

## 13.1.118

### Patch Changes

- Updated dependencies

## 13.1.117

### Patch Changes

- Updated dependencies

## 13.1.116

### Patch Changes

- Updated dependencies

## 13.1.115

### Patch Changes

- Updated dependencies

## 13.1.114

### Patch Changes

- Updated dependencies

## 13.1.113

### Patch Changes

- Updated dependencies

## 13.1.112

### Patch Changes

- Updated dependencies

## 13.1.111

### Patch Changes

- Updated dependencies

## 13.1.110

### Patch Changes

- Updated dependencies

## 13.1.109

### Patch Changes

- Updated dependencies

## 13.1.108

### Patch Changes

- Updated dependencies

## 13.1.107

### Patch Changes

- Updated dependencies

## 13.1.106

### Patch Changes

- Updated dependencies

## 13.1.105

### Patch Changes

- Updated dependencies

## 13.1.104

### Patch Changes

- Updated dependencies

## 13.1.103

### Patch Changes

- Updated dependencies

## 13.1.102

### Patch Changes

- Updated dependencies

## 13.1.101

### Patch Changes

- Updated dependencies

## 13.1.100

### Patch Changes

- Updated dependencies

## 13.1.99

### Patch Changes

- Updated dependencies

## 13.1.98

### Patch Changes

- Updated dependencies

## 13.1.97

### Patch Changes

- Updated dependencies

## 13.1.96

### Patch Changes

- Updated dependencies

## 13.1.95

### Patch Changes

- Updated dependencies

## 13.1.94

### Patch Changes

- Updated dependencies

## 13.1.93

### Patch Changes

- Updated dependencies

## 13.1.92

### Patch Changes

- Updated dependencies

## 13.1.91

### Patch Changes

- Updated dependencies

## 13.1.90

### Patch Changes

- Updated dependencies

## 13.1.89

### Patch Changes

- Updated dependencies

## 13.1.88

### Patch Changes

- Updated dependencies

## 13.1.87

### Patch Changes

- Updated dependencies

## 13.1.86

### Patch Changes

- Updated dependencies

## 13.1.85

### Patch Changes

- Updated dependencies

## 13.1.84

### Patch Changes

- Updated dependencies

## 13.1.83

### Patch Changes

- Updated dependencies

## 13.1.82

### Patch Changes

- Updated dependencies

## 13.1.81

### Patch Changes

- Updated dependencies

## 13.1.80

### Patch Changes

- Updated dependencies

## 13.1.79

### Patch Changes

- Updated dependencies

## 13.1.78

### Patch Changes

- Updated dependencies

## 13.1.77

### Patch Changes

- Updated dependencies

## 13.1.76

### Patch Changes

- Updated dependencies

## 13.1.75

### Patch Changes

- Updated dependencies

## 13.1.74

### Patch Changes

- Updated dependencies

## 13.1.73

### Patch Changes

- Updated dependencies

## 13.1.72

### Patch Changes

- Updated dependencies

## 13.1.71

### Patch Changes

- Updated dependencies

## 13.1.70

### Patch Changes

- Updated dependencies

## 13.1.69

### Patch Changes

- Updated dependencies

## 13.1.68

### Patch Changes

- Updated dependencies

## 13.1.67

### Patch Changes

- Updated dependencies

## 13.1.66

### Patch Changes

- Updated dependencies

## 13.1.65

### Patch Changes

- Updated dependencies

## 13.1.64

### Patch Changes

- Updated dependencies

## 13.1.63

### Patch Changes

- Updated dependencies

## 13.1.62

### Patch Changes

- Updated dependencies

## 13.1.61

### Patch Changes

- Updated dependencies

## 13.1.60

### Patch Changes

- Updated dependencies

## 13.1.59

### Patch Changes

- Updated dependencies

## 13.1.58

### Patch Changes

- Updated dependencies

## 13.1.57

### Patch Changes

- Updated dependencies

## 13.1.56

### Patch Changes

- Updated dependencies

## 13.1.55

### Patch Changes

- Updated dependencies

## 13.1.54

### Patch Changes

- Updated dependencies

## 13.1.53

### Patch Changes

- Updated dependencies

## 13.1.52

### Patch Changes

- Updated dependencies

## 13.1.51

### Patch Changes

- Updated dependencies

## 13.1.50

### Patch Changes

- Updated dependencies

## 13.1.49

### Patch Changes

- Updated dependencies

## 13.1.48

### Patch Changes

- Updated dependencies

## 13.1.47

### Patch Changes

- Updated dependencies

## 13.1.46

### Patch Changes

- Updated dependencies

## 13.1.45

### Patch Changes

- Updated dependencies

## 13.1.44

### Patch Changes

- Updated dependencies

## 13.1.43

### Patch Changes

- Updated dependencies

## 13.1.42

### Patch Changes

- Updated dependencies

## 13.1.41

### Patch Changes

- Updated dependencies

## 13.1.40

### Patch Changes

- Updated dependencies

## 13.1.39

### Patch Changes

- Updated dependencies

## 13.1.38

### Patch Changes

- Updated dependencies

## 13.1.37

### Patch Changes

- Updated dependencies

## 13.1.36

### Patch Changes

- Updated dependencies

## 13.1.35

### Patch Changes

- Updated dependencies

## 13.1.34

### Patch Changes

- Updated dependencies

## 13.1.33

### Patch Changes

- Updated dependencies

## 13.1.32

### Patch Changes

- Updated dependencies

## 13.1.31

### Patch Changes

- Updated dependencies

## 13.1.30

### Patch Changes

- Updated dependencies

## 13.1.29

### Patch Changes

- Updated dependencies

## 13.1.28

### Patch Changes

- Updated dependencies

## 13.1.27

### Patch Changes

- Updated dependencies

## 13.1.26

### Patch Changes

- Updated dependencies

## 13.1.25

### Patch Changes

- Updated dependencies

## 13.1.24

### Patch Changes

- Updated dependencies

## 13.1.23

### Patch Changes

- Updated dependencies

## 13.1.22

### Patch Changes

- Updated dependencies

## 13.1.21

### Patch Changes

- Updated dependencies

## 13.1.20

### Patch Changes

- Updated dependencies

## 13.1.19

### Patch Changes

- Updated dependencies

## 13.1.18

### Patch Changes

- Updated dependencies

## 13.1.17

### Patch Changes

- Updated dependencies

## 13.1.16

### Patch Changes

- Updated dependencies

## 13.1.15

### Patch Changes

- Updated dependencies

## 13.1.14

### Patch Changes

- Updated dependencies

## 13.1.13

### Patch Changes

- Updated dependencies

## 13.1.12

### Patch Changes

- Updated dependencies

## 13.1.11

### Patch Changes

- Updated dependencies

## 13.1.10

### Patch Changes

- Updated dependencies

## 13.1.9

### Patch Changes

- Updated dependencies

## 13.1.8

### Patch Changes

- Updated dependencies

## 13.1.7

### Patch Changes

- Updated dependencies

## 13.1.6

### Patch Changes

- Updated dependencies

## 13.1.5

### Patch Changes

- Updated dependencies

## 13.1.4

### Patch Changes

- Updated dependencies

## 13.1.3

### Patch Changes

- Updated dependencies

## 13.1.2

### Patch Changes

- Updated dependencies

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`1b208e1f7d8f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b208e1f7d8f7) -
  [ux] Adds the entry point for ai image generation to the media insert picker plugin as a new tab.
  This feature is fully behind an experiment gate.

### Patch Changes

- Updated dependencies

## 13.0.171

### Patch Changes

- Updated dependencies

## 13.0.170

### Patch Changes

- Updated dependencies

## 13.0.169

### Patch Changes

- Updated dependencies

## 13.0.168

### Patch Changes

- Updated dependencies

## 13.0.167

### Patch Changes

- Updated dependencies

## 13.0.166

### Patch Changes

- Updated dependencies

## 13.0.165

### Patch Changes

- Updated dependencies

## 13.0.164

### Patch Changes

- Updated dependencies

## 13.0.163

### Patch Changes

- Updated dependencies

## 13.0.162

### Patch Changes

- Updated dependencies

## 13.0.161

### Patch Changes

- Updated dependencies

## 13.0.160

### Patch Changes

- Updated dependencies

## 13.0.159

### Patch Changes

- Updated dependencies

## 13.0.158

### Patch Changes

- Updated dependencies

## 13.0.157

### Patch Changes

- Updated dependencies

## 13.0.156

### Patch Changes

- Updated dependencies

## 13.0.155

### Patch Changes

- Updated dependencies

## 13.0.154

### Patch Changes

- Updated dependencies

## 13.0.153

### Patch Changes

- Updated dependencies

## 13.0.152

### Patch Changes

- Updated dependencies

## 13.0.151

### Patch Changes

- Updated dependencies

## 13.0.150

### Patch Changes

- Updated dependencies

## 13.0.149

### Patch Changes

- Updated dependencies

## 13.0.148

### Patch Changes

- Updated dependencies

## 13.0.147

### Patch Changes

- Updated dependencies

## 13.0.146

### Patch Changes

- Updated dependencies

## 13.0.145

### Patch Changes

- Updated dependencies

## 13.0.144

### Patch Changes

- Updated dependencies

## 13.0.143

### Patch Changes

- Updated dependencies

## 13.0.142

### Patch Changes

- Updated dependencies

## 13.0.141

### Patch Changes

- Updated dependencies

## 13.0.140

### Patch Changes

- Updated dependencies

## 13.0.139

### Patch Changes

- Updated dependencies

## 13.0.138

### Patch Changes

- Updated dependencies

## 13.0.137

### Patch Changes

- Updated dependencies

## 13.0.136

### Patch Changes

- Updated dependencies

## 13.0.135

### Patch Changes

- Updated dependencies

## 13.0.134

### Patch Changes

- Updated dependencies

## 13.0.133

### Patch Changes

- Updated dependencies

## 13.0.132

### Patch Changes

- Updated dependencies

## 13.0.131

### Patch Changes

- Updated dependencies

## 13.0.130

### Patch Changes

- Updated dependencies

## 13.0.129

### Patch Changes

- Updated dependencies

## 13.0.128

### Patch Changes

- Updated dependencies

## 13.0.127

### Patch Changes

- Updated dependencies

## 13.0.126

### Patch Changes

- Updated dependencies

## 13.0.125

### Patch Changes

- Updated dependencies

## 13.0.124

### Patch Changes

- Updated dependencies

## 13.0.123

### Patch Changes

- Updated dependencies

## 13.0.122

### Patch Changes

- Updated dependencies

## 13.0.121

### Patch Changes

- Updated dependencies

## 13.0.120

### Patch Changes

- Updated dependencies

## 13.0.119

### Patch Changes

- Updated dependencies

## 13.0.118

### Patch Changes

- Updated dependencies

## 13.0.117

### Patch Changes

- Updated dependencies

## 13.0.116

### Patch Changes

- Updated dependencies

## 13.0.115

### Patch Changes

- Updated dependencies

## 13.0.114

### Patch Changes

- Updated dependencies

## 13.0.113

### Patch Changes

- Updated dependencies

## 13.0.112

### Patch Changes

- Updated dependencies

## 13.0.111

### Patch Changes

- Updated dependencies

## 13.0.110

### Patch Changes

- Updated dependencies

## 13.0.109

### Patch Changes

- Updated dependencies

## 13.0.108

### Patch Changes

- Updated dependencies

## 13.0.107

### Patch Changes

- Updated dependencies

## 13.0.106

### Patch Changes

- Updated dependencies

## 13.0.105

### Patch Changes

- Updated dependencies

## 13.0.104

### Patch Changes

- Updated dependencies

## 13.0.103

### Patch Changes

- Updated dependencies

## 13.0.102

### Patch Changes

- Updated dependencies

## 13.0.101

### Patch Changes

- Updated dependencies

## 13.0.100

### Patch Changes

- Updated dependencies

## 13.0.99

### Patch Changes

- Updated dependencies

## 13.0.98

### Patch Changes

- Updated dependencies

## 13.0.97

### Patch Changes

- Updated dependencies

## 13.0.96

### Patch Changes

- Updated dependencies

## 13.0.95

### Patch Changes

- Updated dependencies

## 13.0.94

### Patch Changes

- Updated dependencies

## 13.0.93

### Patch Changes

- Updated dependencies

## 13.0.92

### Patch Changes

- Updated dependencies

## 13.0.91

### Patch Changes

- Updated dependencies

## 13.0.90

### Patch Changes

- Updated dependencies

## 13.0.89

### Patch Changes

- Updated dependencies

## 13.0.88

### Patch Changes

- Updated dependencies

## 13.0.87

### Patch Changes

- Updated dependencies

## 13.0.86

### Patch Changes

- Updated dependencies

## 13.0.85

### Patch Changes

- Updated dependencies

## 13.0.84

### Patch Changes

- Updated dependencies

## 13.0.83

### Patch Changes

- [`ef40f467da8e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef40f467da8e6) -
  Fix drag handle not appearing in last layout column and remix button not showing correctly when
  confluence_remix_button_right_side_block_fg is enabled. Layout column drag handles now always show
  regardless of hover side, remix button correctly shows on right-side hover only, and layoutSection
  is always remixable regardless of content.
- Updated dependencies

## 13.0.82

### Patch Changes

- Updated dependencies

## 13.0.81

### Patch Changes

- Updated dependencies

## 13.0.80

### Patch Changes

- Updated dependencies

## 13.0.79

### Patch Changes

- Updated dependencies

## 13.0.78

### Patch Changes

- Updated dependencies

## 13.0.77

### Patch Changes

- Updated dependencies

## 13.0.76

### Patch Changes

- Updated dependencies

## 13.0.75

### Patch Changes

- Updated dependencies

## 13.0.74

### Patch Changes

- Updated dependencies

## 13.0.73

### Patch Changes

- Updated dependencies

## 13.0.72

### Patch Changes

- Updated dependencies

## 13.0.71

### Patch Changes

- Updated dependencies

## 13.0.70

### Patch Changes

- Updated dependencies

## 13.0.69

### Patch Changes

- Updated dependencies

## 13.0.68

### Patch Changes

- Updated dependencies

## 13.0.67

### Patch Changes

- Updated dependencies

## 13.0.66

### Patch Changes

- Updated dependencies

## 13.0.65

### Patch Changes

- Updated dependencies

## 13.0.64

### Patch Changes

- Updated dependencies

## 13.0.63

### Patch Changes

- Updated dependencies

## 13.0.62

### Patch Changes

- Updated dependencies

## 13.0.61

### Patch Changes

- Updated dependencies

## 13.0.60

### Patch Changes

- Updated dependencies

## 13.0.59

### Patch Changes

- Updated dependencies

## 13.0.58

### Patch Changes

- Updated dependencies

## 13.0.57

### Patch Changes

- Updated dependencies

## 13.0.56

### Patch Changes

- Updated dependencies

## 13.0.55

### Patch Changes

- Updated dependencies

## 13.0.54

### Patch Changes

- Updated dependencies

## 13.0.53

### Patch Changes

- Updated dependencies

## 13.0.52

### Patch Changes

- Updated dependencies

## 13.0.51

### Patch Changes

- Updated dependencies

## 13.0.50

### Patch Changes

- Updated dependencies

## 13.0.49

### Patch Changes

- Updated dependencies

## 13.0.48

### Patch Changes

- Updated dependencies

## 13.0.47

### Patch Changes

- Updated dependencies

## 13.0.46

### Patch Changes

- Updated dependencies

## 13.0.45

### Patch Changes

- Updated dependencies

## 13.0.44

### Patch Changes

- Updated dependencies

## 13.0.43

### Patch Changes

- Updated dependencies

## 13.0.42

### Patch Changes

- Updated dependencies

## 13.0.41

### Patch Changes

- Updated dependencies

## 13.0.40

### Patch Changes

- Updated dependencies

## 13.0.39

### Patch Changes

- [`73c46b71987a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c46b71987a0) -
  [ux] Fix remix button sticky for tables right side
- Updated dependencies

## 13.0.38

### Patch Changes

- Updated dependencies

## 13.0.37

### Patch Changes

- Updated dependencies

## 13.0.36

### Patch Changes

- Updated dependencies

## 13.0.35

### Patch Changes

- Updated dependencies

## 13.0.34

### Patch Changes

- Updated dependencies

## 13.0.33

### Patch Changes

- Updated dependencies

## 13.0.32

### Patch Changes

- Updated dependencies

## 13.0.31

### Patch Changes

- Updated dependencies

## 13.0.30

### Patch Changes

- Updated dependencies

## 13.0.29

### Patch Changes

- Updated dependencies

## 13.0.28

### Patch Changes

- Updated dependencies

## 13.0.27

### Patch Changes

- Updated dependencies

## 13.0.26

### Patch Changes

- Updated dependencies

## 13.0.25

### Patch Changes

- Updated dependencies

## 13.0.24

### Patch Changes

- Updated dependencies

## 13.0.23

### Patch Changes

- Updated dependencies

## 13.0.22

### Patch Changes

- Updated dependencies

## 13.0.21

### Patch Changes

- Updated dependencies

## 13.0.20

### Patch Changes

- Updated dependencies

## 13.0.19

### Patch Changes

- Updated dependencies

## 13.0.18

### Patch Changes

- Updated dependencies

## 13.0.17

### Patch Changes

- Updated dependencies

## 13.0.16

### Patch Changes

- Updated dependencies

## 13.0.15

### Patch Changes

- Updated dependencies

## 13.0.14

### Patch Changes

- Updated dependencies

## 13.0.13

### Patch Changes

- Updated dependencies

## 13.0.12

### Patch Changes

- Updated dependencies

## 13.0.11

### Patch Changes

- Updated dependencies

## 13.0.10

### Patch Changes

- Updated dependencies

## 13.0.9

### Patch Changes

- Updated dependencies

## 13.0.8

### Patch Changes

- Updated dependencies

## 13.0.7

### Patch Changes

- Updated dependencies

## 13.0.6

### Patch Changes

- Updated dependencies

## 13.0.5

### Patch Changes

- Updated dependencies

## 13.0.4

### Patch Changes

- Updated dependencies

## 13.0.3

### Patch Changes

- Updated dependencies

## 13.0.2

### Patch Changes

- Updated dependencies

## 13.0.1

### Patch Changes

- Updated dependencies

## 13.0.0

### Major Changes

- [`71de71e52182e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71de71e52182e) -
  Remove @atlaskit/editor-plugin-ncs-metrics

### Patch Changes

- Updated dependencies

## 12.3.7

### Patch Changes

- Updated dependencies

## 12.3.6

### Patch Changes

- Updated dependencies

## 12.3.5

### Patch Changes

- Updated dependencies

## 12.3.4

### Patch Changes

- Updated dependencies

## 12.3.3

### Patch Changes

- Updated dependencies

## 12.3.2

### Patch Changes

- Updated dependencies

## 12.3.1

### Patch Changes

- [`9398ad3ad409c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9398ad3ad409c) -
  [ux] [EDITOR-5376] change single player expands feature gate to the new
  `platform_editor_single_player_expand` experiment
- Updated dependencies

## 12.3.0

### Minor Changes

- [`8cb8a3e42b2c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cb8a3e42b2c2) -
  [ux] EDITOR-5668 Introducing configurable visibility rules to determine which AI actions should
  display in on-paste menu

### Patch Changes

- Updated dependencies

## 12.2.48

### Patch Changes

- Updated dependencies

## 12.2.47

### Patch Changes

- Updated dependencies

## 12.2.46

### Patch Changes

- Updated dependencies

## 12.2.45

### Patch Changes

- Updated dependencies

## 12.2.44

### Patch Changes

- Updated dependencies

## 12.2.43

### Patch Changes

- Updated dependencies

## 12.2.42

### Patch Changes

- Updated dependencies

## 12.2.41

### Patch Changes

- Updated dependencies

## 12.2.40

### Patch Changes

- Updated dependencies

## 12.2.39

### Patch Changes

- Updated dependencies

## 12.2.38

### Patch Changes

- Updated dependencies

## 12.2.37

### Patch Changes

- Updated dependencies

## 12.2.36

### Patch Changes

- Updated dependencies

## 12.2.35

### Patch Changes

- Updated dependencies

## 12.2.34

### Patch Changes

- Updated dependencies

## 12.2.33

### Patch Changes

- Updated dependencies

## 12.2.32

### Patch Changes

- Updated dependencies

## 12.2.31

### Patch Changes

- Updated dependencies

## 12.2.30

### Patch Changes

- Updated dependencies

## 12.2.29

### Patch Changes

- Updated dependencies

## 12.2.28

### Patch Changes

- Updated dependencies

## 12.2.27

### Patch Changes

- Updated dependencies

## 12.2.26

### Patch Changes

- Updated dependencies

## 12.2.25

### Patch Changes

- Updated dependencies

## 12.2.24

### Patch Changes

- Updated dependencies

## 12.2.23

### Patch Changes

- Updated dependencies

## 12.2.22

### Patch Changes

- Updated dependencies

## 12.2.21

### Patch Changes

- Updated dependencies

## 12.2.20

### Patch Changes

- Updated dependencies

## 12.2.19

### Patch Changes

- Updated dependencies

## 12.2.18

### Patch Changes

- Updated dependencies

## 12.2.17

### Patch Changes

- Updated dependencies

## 12.2.16

### Patch Changes

- Updated dependencies

## 12.2.15

### Patch Changes

- Updated dependencies

## 12.2.14

### Patch Changes

- Updated dependencies

## 12.2.13

### Patch Changes

- [`35fd4b17a4355`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35fd4b17a4355) -
  EDITOR-5598 Create initial implementation of Editor UI Control Registry, implementing its API for
  adding elements to the registry and retrieving menu elements for a surface.
- Updated dependencies

## 12.2.12

### Patch Changes

- Updated dependencies

## 12.2.11

### Patch Changes

- Updated dependencies

## 12.2.10

### Patch Changes

- Updated dependencies

## 12.2.9

### Patch Changes

- Updated dependencies

## 12.2.8

### Patch Changes

- [`f5af4a28f2237`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5af4a28f2237) -
  Add node decoration registration API to block-controls plugin
- Updated dependencies

## 12.2.7

### Patch Changes

- Updated dependencies

## 12.2.6

### Patch Changes

- Updated dependencies

## 12.2.5

### Patch Changes

- Updated dependencies

## 12.2.4

### Patch Changes

- Updated dependencies

## 12.2.3

### Patch Changes

- Updated dependencies

## 12.2.2

### Patch Changes

- Updated dependencies

## 12.2.1

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [`a0aa8f73bbd02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0aa8f73bbd02) -
  [ux] EDITOR-5466 Introduce new popup menu for paste actions which includes existing functionality
  used by the existing floatingToolbar implementation

### Patch Changes

- Updated dependencies

## 12.1.9

### Patch Changes

- Updated dependencies

## 12.1.8

### Patch Changes

- Updated dependencies

## 12.1.7

### Patch Changes

- Updated dependencies

## 12.1.6

### Patch Changes

- Updated dependencies

## 12.1.5

### Patch Changes

- Updated dependencies

## 12.1.4

### Patch Changes

- Updated dependencies

## 12.1.3

### Patch Changes

- Updated dependencies

## 12.1.2

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`53b2139bd64f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53b2139bd64f1) -
  Add @atlaskit/editor-plugin-ui-control-registry package

### Patch Changes

- Updated dependencies

## 12.0.52

### Patch Changes

- Updated dependencies

## 12.0.51

### Patch Changes

- Updated dependencies

## 12.0.50

### Patch Changes

- Updated dependencies

## 12.0.49

### Patch Changes

- Updated dependencies

## 12.0.48

### Patch Changes

- Updated dependencies

## 12.0.47

### Patch Changes

- Updated dependencies

## 12.0.46

### Patch Changes

- Updated dependencies

## 12.0.45

### Patch Changes

- Updated dependencies

## 12.0.44

### Patch Changes

- Updated dependencies

## 12.0.43

### Patch Changes

- Updated dependencies

## 12.0.42

### Patch Changes

- Updated dependencies

## 12.0.41

### Patch Changes

- Updated dependencies

## 12.0.40

### Patch Changes

- Updated dependencies

## 12.0.39

### Patch Changes

- Updated dependencies

## 12.0.38

### Patch Changes

- Updated dependencies

## 12.0.37

### Patch Changes

- Updated dependencies

## 12.0.36

### Patch Changes

- Updated dependencies

## 12.0.35

### Patch Changes

- Updated dependencies

## 12.0.34

### Patch Changes

- Updated dependencies

## 12.0.33

### Patch Changes

- Updated dependencies

## 12.0.32

### Patch Changes

- Updated dependencies

## 12.0.31

### Patch Changes

- Updated dependencies

## 12.0.30

### Patch Changes

- Updated dependencies

## 12.0.29

### Patch Changes

- Updated dependencies

## 12.0.28

### Patch Changes

- Updated dependencies

## 12.0.27

### Patch Changes

- Updated dependencies

## 12.0.26

### Patch Changes

- Updated dependencies

## 12.0.25

### Patch Changes

- Updated dependencies

## 12.0.24

### Patch Changes

- Updated dependencies

## 12.0.23

### Patch Changes

- Updated dependencies

## 12.0.22

### Patch Changes

- Updated dependencies

## 12.0.21

### Patch Changes

- Updated dependencies

## 12.0.20

### Patch Changes

- Updated dependencies

## 12.0.19

### Patch Changes

- Updated dependencies

## 12.0.18

### Patch Changes

- Updated dependencies

## 12.0.17

### Patch Changes

- Updated dependencies

## 12.0.16

### Patch Changes

- Updated dependencies

## 12.0.15

### Patch Changes

- Updated dependencies

## 12.0.14

### Patch Changes

- Updated dependencies

## 12.0.13

### Patch Changes

- Updated dependencies

## 12.0.12

### Patch Changes

- Updated dependencies

## 12.0.11

### Patch Changes

- Updated dependencies

## 12.0.10

### Patch Changes

- Updated dependencies

## 12.0.9

### Patch Changes

- Updated dependencies

## 12.0.8

### Patch Changes

- Updated dependencies

## 12.0.7

### Patch Changes

- Updated dependencies

## 12.0.6

### Patch Changes

- Updated dependencies

## 12.0.5

### Patch Changes

- Updated dependencies

## 12.0.4

### Patch Changes

- Updated dependencies

## 12.0.3

### Patch Changes

- Updated dependencies

## 12.0.2

### Patch Changes

- Updated dependencies

## 12.0.1

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [`d7d5c764d05d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7d5c764d05d1) -
  EDITOR-4942: Remove AI Suggestions plugin from editor-plugins. AI Suggestions Editor Plugin was
  unintentionally added to the editor-plugins package.

## 11.4.2

### Patch Changes

- Updated dependencies

## 11.4.1

### Patch Changes

- Updated dependencies

## 11.4.0

### Minor Changes

- [`97e373e31a1bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97e373e31a1bd) -
  Set up AI Suggestions Plugin for Suggested Edits.

### Patch Changes

- Updated dependencies

## 11.3.53

### Patch Changes

- Updated dependencies

## 11.3.52

### Patch Changes

- Updated dependencies

## 11.3.51

### Patch Changes

- Updated dependencies

## 11.3.50

### Patch Changes

- Updated dependencies

## 11.3.49

### Patch Changes

- Updated dependencies

## 11.3.48

### Patch Changes

- Updated dependencies

## 11.3.47

### Patch Changes

- Updated dependencies

## 11.3.46

### Patch Changes

- Updated dependencies

## 11.3.45

### Patch Changes

- Updated dependencies

## 11.3.44

### Patch Changes

- Updated dependencies

## 11.3.43

### Patch Changes

- Updated dependencies

## 11.3.42

### Patch Changes

- Updated dependencies

## 11.3.41

### Patch Changes

- Updated dependencies

## 11.3.40

### Patch Changes

- Updated dependencies

## 11.3.39

### Patch Changes

- Updated dependencies

## 11.3.38

### Patch Changes

- Updated dependencies

## 11.3.37

### Patch Changes

- Updated dependencies

## 11.3.36

### Patch Changes

- Updated dependencies

## 11.3.35

### Patch Changes

- [`79401b181112e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79401b181112e) -
  Add sideEffects false to the plugin package.json

## 11.3.34

### Patch Changes

- [`9068b92adf796`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9068b92adf796) -
  [ux] EDITOR-4439 Implement option to raise warn flag on paste for unsupported content
- Updated dependencies

## 11.3.33

### Patch Changes

- Updated dependencies

## 11.3.32

### Patch Changes

- Updated dependencies

## 11.3.31

### Patch Changes

- Updated dependencies

## 11.3.30

### Patch Changes

- Updated dependencies

## 11.3.29

### Patch Changes

- Updated dependencies

## 11.3.28

### Patch Changes

- Updated dependencies

## 11.3.27

### Patch Changes

- Updated dependencies

## 11.3.26

### Patch Changes

- Updated dependencies

## 11.3.25

### Patch Changes

- Updated dependencies

## 11.3.24

### Patch Changes

- Updated dependencies

## 11.3.23

### Patch Changes

- Updated dependencies

## 11.3.22

### Patch Changes

- Updated dependencies

## 11.3.21

### Patch Changes

- Updated dependencies

## 11.3.20

### Patch Changes

- Updated dependencies

## 11.3.19

### Patch Changes

- Updated dependencies

## 11.3.18

### Patch Changes

- Updated dependencies

## 11.3.17

### Patch Changes

- Updated dependencies

## 11.3.16

### Patch Changes

- Updated dependencies

## 11.3.15

### Patch Changes

- Updated dependencies

## 11.3.14

### Patch Changes

- Updated dependencies

## 11.3.13

### Patch Changes

- Updated dependencies

## 11.3.12

### Patch Changes

- Updated dependencies

## 11.3.11

### Patch Changes

- Updated dependencies

## 11.3.10

### Patch Changes

- Updated dependencies

## 11.3.9

### Patch Changes

- Updated dependencies

## 11.3.8

### Patch Changes

- Updated dependencies

## 11.3.7

### Patch Changes

- Updated dependencies

## 11.3.6

### Patch Changes

- Updated dependencies

## 11.3.5

### Patch Changes

- Updated dependencies

## 11.3.4

### Patch Changes

- Updated dependencies

## 11.3.3

### Patch Changes

- Updated dependencies

## 11.3.2

### Patch Changes

- Updated dependencies

## 11.3.1

### Patch Changes

- Updated dependencies

## 11.3.0

### Minor Changes

- [`77341edf4fd78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77341edf4fd78) -
  [EDITOR-3786] Added a new plugin `@atlaskit/editor-plugin-content-format`, and made
  `@atlaskit/editor-plugin-code-block-advanced` have a dependancy on it. Removed the ResizeObserver
  from `@atlaskit/editor-plugin-code-block-advanced` and replaced it with a way to observe changes
  to the `contentMode`. Updated examples to update the state of the new plugin so that examples work
  with the new behaviour.

### Patch Changes

- Updated dependencies

## 11.2.48

### Patch Changes

- Updated dependencies

## 11.2.47

### Patch Changes

- Updated dependencies

## 11.2.46

### Patch Changes

- Updated dependencies

## 11.2.45

### Patch Changes

- Updated dependencies

## 11.2.44

### Patch Changes

- Updated dependencies

## 11.2.43

### Patch Changes

- Updated dependencies

## 11.2.42

### Patch Changes

- Updated dependencies

## 11.2.41

### Patch Changes

- Updated dependencies

## 11.2.40

### Patch Changes

- Updated dependencies

## 11.2.39

### Patch Changes

- Updated dependencies

## 11.2.38

### Patch Changes

- Updated dependencies

## 11.2.37

### Patch Changes

- Updated dependencies

## 11.2.36

### Patch Changes

- Updated dependencies

## 11.2.35

### Patch Changes

- Updated dependencies

## 11.2.34

### Patch Changes

- Updated dependencies

## 11.2.33

### Patch Changes

- Updated dependencies

## 11.2.32

### Patch Changes

- Updated dependencies

## 11.2.31

### Patch Changes

- Updated dependencies

## 11.2.30

### Patch Changes

- Updated dependencies

## 11.2.29

### Patch Changes

- Updated dependencies

## 11.2.28

### Patch Changes

- Updated dependencies

## 11.2.27

### Patch Changes

- Updated dependencies

## 11.2.26

### Patch Changes

- Updated dependencies

## 11.2.25

### Patch Changes

- Updated dependencies

## 11.2.24

### Patch Changes

- Updated dependencies

## 11.2.23

### Patch Changes

- Updated dependencies

## 11.2.22

### Patch Changes

- Updated dependencies

## 11.2.21

### Patch Changes

- Updated dependencies

## 11.2.20

### Patch Changes

- Updated dependencies

## 11.2.19

### Patch Changes

- Updated dependencies

## 11.2.18

### Patch Changes

- Updated dependencies

## 11.2.17

### Patch Changes

- Updated dependencies

## 11.2.16

### Patch Changes

- Updated dependencies

## 11.2.15

### Patch Changes

- Updated dependencies

## 11.2.14

### Patch Changes

- Updated dependencies

## 11.2.13

### Patch Changes

- Updated dependencies

## 11.2.12

### Patch Changes

- Updated dependencies

## 11.2.11

### Patch Changes

- Updated dependencies

## 11.2.10

### Patch Changes

- Updated dependencies

## 11.2.9

### Patch Changes

- Updated dependencies

## 11.2.8

### Patch Changes

- Updated dependencies

## 11.2.7

### Patch Changes

- Updated dependencies

## 11.2.6

### Patch Changes

- Updated dependencies

## 11.2.5

### Patch Changes

- Updated dependencies

## 11.2.4

### Patch Changes

- Updated dependencies

## 11.2.3

### Patch Changes

- Updated dependencies

## 11.2.2

### Patch Changes

- Updated dependencies

## 11.2.1

### Patch Changes

- Updated dependencies

## 11.2.0

### Minor Changes

- [`3323827ca91e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3323827ca91e6) -
  [ux] EDITOR-4139 Refactor existing image editing functionality into its own plugin
  editor-plugin-media-editing

### Patch Changes

- Updated dependencies

## 11.1.191

### Patch Changes

- Updated dependencies

## 11.1.190

### Patch Changes

- Updated dependencies

## 11.1.189

### Patch Changes

- Updated dependencies

## 11.1.188

### Patch Changes

- Updated dependencies

## 11.1.187

### Patch Changes

- Updated dependencies

## 11.1.186

### Patch Changes

- Updated dependencies

## 11.1.185

### Patch Changes

- Updated dependencies

## 11.1.184

### Patch Changes

- Updated dependencies

## 11.1.183

### Patch Changes

- Updated dependencies

## 11.1.182

### Patch Changes

- Updated dependencies

## 11.1.181

### Patch Changes

- Updated dependencies

## 11.1.180

### Patch Changes

- Updated dependencies

## 11.1.179

### Patch Changes

- Updated dependencies

## 11.1.178

### Patch Changes

- Updated dependencies

## 11.1.177

### Patch Changes

- Updated dependencies

## 11.1.176

### Patch Changes

- Updated dependencies

## 11.1.175

### Patch Changes

- Updated dependencies

## 11.1.174

### Patch Changes

- Updated dependencies

## 11.1.173

### Patch Changes

- Updated dependencies

## 11.1.172

### Patch Changes

- Updated dependencies

## 11.1.171

### Patch Changes

- Updated dependencies

## 11.1.170

### Patch Changes

- Updated dependencies

## 11.1.169

### Patch Changes

- Updated dependencies

## 11.1.168

### Patch Changes

- Updated dependencies

## 11.1.167

### Patch Changes

- Updated dependencies

## 11.1.166

### Patch Changes

- Updated dependencies

## 11.1.165

### Patch Changes

- Updated dependencies

## 11.1.164

### Patch Changes

- Updated dependencies

## 11.1.163

### Patch Changes

- Updated dependencies

## 11.1.162

### Patch Changes

- Updated dependencies

## 11.1.161

### Patch Changes

- Updated dependencies

## 11.1.160

### Patch Changes

- Updated dependencies

## 11.1.159

### Patch Changes

- Updated dependencies

## 11.1.158

### Patch Changes

- Updated dependencies

## 11.1.157

### Patch Changes

- Updated dependencies

## 11.1.156

### Patch Changes

- Updated dependencies

## 11.1.155

### Patch Changes

- Updated dependencies

## 11.1.154

### Patch Changes

- Updated dependencies

## 11.1.153

### Patch Changes

- Updated dependencies

## 11.1.152

### Patch Changes

- Updated dependencies

## 11.1.151

### Patch Changes

- Updated dependencies

## 11.1.150

### Patch Changes

- Updated dependencies

## 11.1.149

### Patch Changes

- Updated dependencies

## 11.1.148

### Patch Changes

- Updated dependencies

## 11.1.147

### Patch Changes

- Updated dependencies

## 11.1.146

### Patch Changes

- Updated dependencies

## 11.1.145

### Patch Changes

- Updated dependencies

## 11.1.144

### Patch Changes

- Updated dependencies

## 11.1.143

### Patch Changes

- Updated dependencies

## 11.1.142

### Patch Changes

- Updated dependencies

## 11.1.141

### Patch Changes

- Updated dependencies

## 11.1.140

### Patch Changes

- Updated dependencies

## 11.1.139

### Patch Changes

- Updated dependencies

## 11.1.138

### Patch Changes

- Updated dependencies

## 11.1.137

### Patch Changes

- Updated dependencies

## 11.1.136

### Patch Changes

- Updated dependencies

## 11.1.135

### Patch Changes

- Updated dependencies

## 11.1.134

### Patch Changes

- Updated dependencies

## 11.1.133

### Patch Changes

- Updated dependencies

## 11.1.132

### Patch Changes

- Updated dependencies

## 11.1.131

### Patch Changes

- Updated dependencies

## 11.1.130

### Patch Changes

- Updated dependencies

## 11.1.129

### Patch Changes

- Updated dependencies

## 11.1.128

### Patch Changes

- Updated dependencies

## 11.1.127

### Patch Changes

- Updated dependencies

## 11.1.126

### Patch Changes

- Updated dependencies

## 11.1.125

### Patch Changes

- Updated dependencies

## 11.1.124

### Patch Changes

- Updated dependencies

## 11.1.123

### Patch Changes

- Updated dependencies

## 11.1.122

### Patch Changes

- Updated dependencies

## 11.1.121

### Patch Changes

- Updated dependencies

## 11.1.120

### Patch Changes

- Updated dependencies

## 11.1.119

### Patch Changes

- Updated dependencies

## 11.1.118

### Patch Changes

- Updated dependencies

## 11.1.117

### Patch Changes

- Updated dependencies

## 11.1.116

### Patch Changes

- Updated dependencies

## 11.1.115

### Patch Changes

- Updated dependencies

## 11.1.114

### Patch Changes

- Updated dependencies

## 11.1.113

### Patch Changes

- Updated dependencies

## 11.1.112

### Patch Changes

- Updated dependencies

## 11.1.111

### Patch Changes

- Updated dependencies

## 11.1.110

### Patch Changes

- Updated dependencies

## 11.1.109

### Patch Changes

- Updated dependencies

## 11.1.108

### Patch Changes

- Updated dependencies

## 11.1.107

### Patch Changes

- Updated dependencies

## 11.1.106

### Patch Changes

- Updated dependencies

## 11.1.105

### Patch Changes

- Updated dependencies

## 11.1.104

### Patch Changes

- Updated dependencies

## 11.1.103

### Patch Changes

- Updated dependencies

## 11.1.102

### Patch Changes

- Updated dependencies

## 11.1.101

### Patch Changes

- Updated dependencies

## 11.1.100

### Patch Changes

- Updated dependencies

## 11.1.99

### Patch Changes

- Updated dependencies

## 11.1.98

### Patch Changes

- Updated dependencies

## 11.1.97

### Patch Changes

- Updated dependencies

## 11.1.96

### Patch Changes

- Updated dependencies

## 11.1.95

### Patch Changes

- Updated dependencies

## 11.1.94

### Patch Changes

- Updated dependencies

## 11.1.93

### Patch Changes

- Updated dependencies

## 11.1.92

### Patch Changes

- Updated dependencies

## 11.1.91

### Patch Changes

- Updated dependencies

## 11.1.90

### Patch Changes

- Updated dependencies

## 11.1.89

### Patch Changes

- Updated dependencies

## 11.1.88

### Patch Changes

- Updated dependencies

## 11.1.87

### Patch Changes

- Updated dependencies

## 11.1.86

### Patch Changes

- Updated dependencies

## 11.1.85

### Patch Changes

- Updated dependencies

## 11.1.84

### Patch Changes

- Updated dependencies

## 11.1.83

### Patch Changes

- Updated dependencies

## 11.1.82

### Patch Changes

- Updated dependencies

## 11.1.81

### Patch Changes

- Updated dependencies

## 11.1.80

### Patch Changes

- Updated dependencies

## 11.1.79

### Patch Changes

- Updated dependencies

## 11.1.78

### Patch Changes

- Updated dependencies

## 11.1.77

### Patch Changes

- Updated dependencies

## 11.1.76

### Patch Changes

- Updated dependencies

## 11.1.75

### Patch Changes

- Updated dependencies

## 11.1.74

### Patch Changes

- Updated dependencies

## 11.1.73

### Patch Changes

- Updated dependencies

## 11.1.72

### Patch Changes

- Updated dependencies

## 11.1.71

### Patch Changes

- Updated dependencies

## 11.1.70

### Patch Changes

- Updated dependencies

## 11.1.69

### Patch Changes

- Updated dependencies

## 11.1.68

### Patch Changes

- Updated dependencies

## 11.1.67

### Patch Changes

- Updated dependencies

## 11.1.66

### Patch Changes

- Updated dependencies

## 11.1.65

### Patch Changes

- Updated dependencies

## 11.1.64

### Patch Changes

- Updated dependencies

## 11.1.63

### Patch Changes

- Updated dependencies

## 11.1.62

### Patch Changes

- Updated dependencies

## 11.1.61

### Patch Changes

- Updated dependencies

## 11.1.60

### Patch Changes

- Updated dependencies

## 11.1.59

### Patch Changes

- Updated dependencies

## 11.1.58

### Patch Changes

- Updated dependencies

## 11.1.57

### Patch Changes

- Updated dependencies

## 11.1.56

### Patch Changes

- Updated dependencies

## 11.1.55

### Patch Changes

- Updated dependencies

## 11.1.54

### Patch Changes

- Updated dependencies

## 11.1.53

### Patch Changes

- Updated dependencies

## 11.1.52

### Patch Changes

- Updated dependencies

## 11.1.51

### Patch Changes

- Updated dependencies

## 11.1.50

### Patch Changes

- Updated dependencies

## 11.1.49

### Patch Changes

- Updated dependencies

## 11.1.48

### Patch Changes

- Updated dependencies

## 11.1.47

### Patch Changes

- Updated dependencies

## 11.1.46

### Patch Changes

- Updated dependencies

## 11.1.45

### Patch Changes

- Updated dependencies

## 11.1.44

### Patch Changes

- Updated dependencies

## 11.1.43

### Patch Changes

- Updated dependencies

## 11.1.42

### Patch Changes

- Updated dependencies

## 11.1.41

### Patch Changes

- Updated dependencies

## 11.1.40

### Patch Changes

- Updated dependencies

## 11.1.39

### Patch Changes

- Updated dependencies

## 11.1.38

### Patch Changes

- Updated dependencies

## 11.1.37

### Patch Changes

- Updated dependencies

## 11.1.36

### Patch Changes

- Updated dependencies

## 11.1.35

### Patch Changes

- Updated dependencies

## 11.1.34

### Patch Changes

- Updated dependencies

## 11.1.33

### Patch Changes

- Updated dependencies

## 11.1.32

### Patch Changes

- Updated dependencies

## 11.1.31

### Patch Changes

- Updated dependencies

## 11.1.30

### Patch Changes

- Updated dependencies

## 11.1.29

### Patch Changes

- Updated dependencies

## 11.1.28

### Patch Changes

- Updated dependencies

## 11.1.27

### Patch Changes

- Updated dependencies

## 11.1.26

### Patch Changes

- Updated dependencies

## 11.1.25

### Patch Changes

- Updated dependencies

## 11.1.24

### Patch Changes

- Updated dependencies

## 11.1.23

### Patch Changes

- Updated dependencies

## 11.1.22

### Patch Changes

- Updated dependencies

## 11.1.21

### Patch Changes

- Updated dependencies

## 11.1.20

### Patch Changes

- Updated dependencies

## 11.1.19

### Patch Changes

- Updated dependencies

## 11.1.18

### Patch Changes

- Updated dependencies

## 11.1.17

### Patch Changes

- Updated dependencies

## 11.1.16

### Patch Changes

- Updated dependencies

## 11.1.15

### Patch Changes

- Updated dependencies

## 11.1.14

### Patch Changes

- Updated dependencies

## 11.1.13

### Patch Changes

- Updated dependencies

## 11.1.12

### Patch Changes

- Updated dependencies

## 11.1.11

### Patch Changes

- Updated dependencies

## 11.1.10

### Patch Changes

- Updated dependencies

## 11.1.9

### Patch Changes

- Updated dependencies

## 11.1.8

### Patch Changes

- Updated dependencies

## 11.1.7

### Patch Changes

- Updated dependencies

## 11.1.6

### Patch Changes

- Updated dependencies

## 11.1.5

### Patch Changes

- Updated dependencies

## 11.1.4

### Patch Changes

- Updated dependencies

## 11.1.3

### Patch Changes

- Updated dependencies

## 11.1.2

### Patch Changes

- Updated dependencies

## 11.1.1

### Patch Changes

- Updated dependencies

## 11.1.0

### Minor Changes

- [`0adf16debc7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0adf16debc7be) -
  EDITOR-2450 Sync Block Prototype clean up

### Patch Changes

- Updated dependencies

## 11.0.48

### Patch Changes

- Updated dependencies

## 11.0.47

### Patch Changes

- Updated dependencies

## 11.0.46

### Patch Changes

- Updated dependencies

## 11.0.45

### Patch Changes

- Updated dependencies

## 11.0.44

### Patch Changes

- Updated dependencies

## 11.0.43

### Patch Changes

- Updated dependencies

## 11.0.42

### Patch Changes

- Updated dependencies

## 11.0.41

### Patch Changes

- Updated dependencies

## 11.0.40

### Patch Changes

- Updated dependencies

## 11.0.39

### Patch Changes

- Updated dependencies

## 11.0.38

### Patch Changes

- Updated dependencies

## 11.0.37

### Patch Changes

- Updated dependencies

## 11.0.36

### Patch Changes

- Updated dependencies

## 11.0.35

### Patch Changes

- Updated dependencies

## 11.0.34

### Patch Changes

- Updated dependencies

## 11.0.33

### Patch Changes

- Updated dependencies

## 11.0.32

### Patch Changes

- Updated dependencies

## 11.0.31

### Patch Changes

- Updated dependencies

## 11.0.30

### Patch Changes

- Updated dependencies

## 11.0.29

### Patch Changes

- Updated dependencies

## 11.0.28

### Patch Changes

- Updated dependencies

## 11.0.27

### Patch Changes

- Updated dependencies

## 11.0.26

### Patch Changes

- Updated dependencies

## 11.0.25

### Patch Changes

- Updated dependencies

## 11.0.24

### Patch Changes

- Updated dependencies

## 11.0.23

### Patch Changes

- Updated dependencies

## 11.0.22

### Patch Changes

- Updated dependencies

## 11.0.21

### Patch Changes

- Updated dependencies

## 11.0.20

### Patch Changes

- Updated dependencies

## 11.0.19

### Patch Changes

- Updated dependencies

## 11.0.18

### Patch Changes

- Updated dependencies

## 11.0.17

### Patch Changes

- Updated dependencies

## 11.0.16

### Patch Changes

- Updated dependencies

## 11.0.15

### Patch Changes

- Updated dependencies

## 11.0.14

### Patch Changes

- Updated dependencies

## 11.0.13

### Patch Changes

- Updated dependencies

## 11.0.12

### Patch Changes

- Updated dependencies

## 11.0.11

### Patch Changes

- Updated dependencies

## 11.0.10

### Patch Changes

- Updated dependencies

## 11.0.9

### Patch Changes

- Updated dependencies

## 11.0.8

### Patch Changes

- Updated dependencies

## 11.0.7

### Patch Changes

- Updated dependencies

## 11.0.6

### Patch Changes

- Updated dependencies

## 11.0.5

### Patch Changes

- Updated dependencies

## 11.0.4

### Patch Changes

- Updated dependencies

## 11.0.3

### Patch Changes

- Updated dependencies

## 11.0.2

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- Updated dependencies

## 11.0.0

### Major Changes

- [`be54c7e850cd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be54c7e850cd3) -
  remove unused deprecated styles used to be consumed in editor content styles

### Patch Changes

- Updated dependencies

## 10.6.52

### Patch Changes

- Updated dependencies

## 10.6.51

### Patch Changes

- Updated dependencies

## 10.6.50

### Patch Changes

- Updated dependencies

## 10.6.49

### Patch Changes

- Updated dependencies

## 10.6.48

### Patch Changes

- Updated dependencies

## 10.6.47

### Patch Changes

- Updated dependencies

## 10.6.46

### Patch Changes

- Updated dependencies

## 10.6.45

### Patch Changes

- Updated dependencies

## 10.6.44

### Patch Changes

- Updated dependencies

## 10.6.43

### Patch Changes

- Updated dependencies

## 10.6.42

### Patch Changes

- Updated dependencies

## 10.6.41

### Patch Changes

- Updated dependencies

## 10.6.40

### Patch Changes

- Updated dependencies

## 10.6.39

### Patch Changes

- Updated dependencies

## 10.6.38

### Patch Changes

- Updated dependencies

## 10.6.37

### Patch Changes

- Updated dependencies

## 10.6.36

### Patch Changes

- Updated dependencies

## 10.6.35

### Patch Changes

- Updated dependencies

## 10.6.34

### Patch Changes

- Updated dependencies

## 10.6.33

### Patch Changes

- Updated dependencies

## 10.6.32

### Patch Changes

- Updated dependencies

## 10.6.31

### Patch Changes

- Updated dependencies

## 10.6.30

### Patch Changes

- Updated dependencies

## 10.6.29

### Patch Changes

- Updated dependencies

## 10.6.28

### Patch Changes

- Updated dependencies

## 10.6.27

### Patch Changes

- Updated dependencies

## 10.6.26

### Patch Changes

- Updated dependencies

## 10.6.25

### Patch Changes

- Updated dependencies

## 10.6.24

### Patch Changes

- [`2f81c0f3bf21d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f81c0f3bf21d) -
  [ux] ED-29318 [CR-6b] Add new toolbar icons to comment editor
- Updated dependencies

## 10.6.23

### Patch Changes

- Updated dependencies

## 10.6.22

### Patch Changes

- Updated dependencies

## 10.6.21

### Patch Changes

- Updated dependencies

## 10.6.20

### Patch Changes

- Updated dependencies

## 10.6.19

### Patch Changes

- Updated dependencies

## 10.6.18

### Patch Changes

- Updated dependencies

## 10.6.17

### Patch Changes

- Updated dependencies

## 10.6.16

### Patch Changes

- Updated dependencies

## 10.6.15

### Patch Changes

- Updated dependencies

## 10.6.14

### Patch Changes

- Updated dependencies

## 10.6.13

### Patch Changes

- Updated dependencies

## 10.6.12

### Patch Changes

- Updated dependencies

## 10.6.11

### Patch Changes

- Updated dependencies

## 10.6.10

### Patch Changes

- Updated dependencies

## 10.6.9

### Patch Changes

- Updated dependencies

## 10.6.8

### Patch Changes

- Updated dependencies

## 10.6.7

### Patch Changes

- Updated dependencies

## 10.6.6

### Patch Changes

- Updated dependencies

## 10.6.5

### Patch Changes

- Updated dependencies

## 10.6.4

### Patch Changes

- Updated dependencies

## 10.6.3

### Patch Changes

- Updated dependencies

## 10.6.2

### Patch Changes

- Updated dependencies

## 10.6.1

### Patch Changes

- Updated dependencies

## 10.6.0

### Minor Changes

- [`e49f1d35e507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e49f1d35e507a) -
  [https://product-fabric.atlassian.net/browse/ED-29349](ED-29349) - add one tick provider (SSR)
  support for emojis in editor and live pages

### Patch Changes

- Updated dependencies

## 10.5.16

### Patch Changes

- Updated dependencies

## 10.5.15

### Patch Changes

- Updated dependencies

## 10.5.14

### Patch Changes

- Updated dependencies

## 10.5.13

### Patch Changes

- Updated dependencies

## 10.5.12

### Patch Changes

- Updated dependencies

## 10.5.11

### Patch Changes

- Updated dependencies

## 10.5.10

### Patch Changes

- Updated dependencies

## 10.5.9

### Patch Changes

- Updated dependencies

## 10.5.8

### Patch Changes

- Updated dependencies

## 10.5.7

### Patch Changes

- Updated dependencies

## 10.5.6

### Patch Changes

- Updated dependencies

## 10.5.5

### Patch Changes

- [`d278f35b3fb0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d278f35b3fb0f) -
  Cleaned up platform_editor_element_drag_and_drop_ed_23873
- Updated dependencies

## 10.5.4

### Patch Changes

- Updated dependencies

## 10.5.3

### Patch Changes

- Updated dependencies

## 10.5.2

### Patch Changes

- Updated dependencies

## 10.5.1

### Patch Changes

- Updated dependencies

## 10.5.0

### Minor Changes

- [`a471e1e42004e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a471e1e42004e) -
  [ux] ED-29329: Remove limited mode banner and replace with a limited mode flag, reusing
  confluence's flag setup.

### Patch Changes

- Updated dependencies

## 10.4.29

### Patch Changes

- Updated dependencies

## 10.4.28

### Patch Changes

- Updated dependencies

## 10.4.27

### Patch Changes

- [`1a1f634a70d97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a1f634a70d97) -
  Added Sync Block Editor and Sync Block Renderer
- Updated dependencies

## 10.4.26

### Patch Changes

- Updated dependencies

## 10.4.25

### Patch Changes

- Updated dependencies

## 10.4.24

### Patch Changes

- Updated dependencies

## 10.4.23

### Patch Changes

- Updated dependencies

## 10.4.22

### Patch Changes

- Updated dependencies

## 10.4.21

### Patch Changes

- Updated dependencies

## 10.4.20

### Patch Changes

- Updated dependencies

## 10.4.19

### Patch Changes

- Updated dependencies

## 10.4.18

### Patch Changes

- Updated dependencies

## 10.4.17

### Patch Changes

- Updated dependencies

## 10.4.16

### Patch Changes

- Updated dependencies

## 10.4.15

### Patch Changes

- Updated dependencies

## 10.4.14

### Patch Changes

- Updated dependencies

## 10.4.13

### Patch Changes

- Updated dependencies

## 10.4.12

### Patch Changes

- Updated dependencies

## 10.4.11

### Patch Changes

- Updated dependencies

## 10.4.10

### Patch Changes

- Updated dependencies

## 10.4.9

### Patch Changes

- Updated dependencies

## 10.4.8

### Patch Changes

- Updated dependencies

## 10.4.7

### Patch Changes

- Updated dependencies

## 10.4.6

### Patch Changes

- Updated dependencies

## 10.4.5

### Patch Changes

- Updated dependencies

## 10.4.4

### Patch Changes

- Updated dependencies

## 10.4.3

### Patch Changes

- Updated dependencies

## 10.4.2

### Patch Changes

- Updated dependencies

## 10.4.1

### Patch Changes

- Updated dependencies

## 10.4.0

### Minor Changes

- [`168d76bdf8be6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/168d76bdf8be6) -
  Created new synced-block plugin (scaffolding only)

### Patch Changes

- Updated dependencies

## 10.3.17

### Patch Changes

- Updated dependencies

## 10.3.16

### Patch Changes

- Updated dependencies

## 10.3.15

### Patch Changes

- Updated dependencies

## 10.3.14

### Patch Changes

- Updated dependencies

## 10.3.13

### Patch Changes

- Updated dependencies

## 10.3.12

### Patch Changes

- Updated dependencies

## 10.3.11

### Patch Changes

- Updated dependencies

## 10.3.10

### Patch Changes

- Updated dependencies

## 10.3.9

### Patch Changes

- Updated dependencies

## 10.3.8

### Patch Changes

- Updated dependencies

## 10.3.7

### Patch Changes

- Updated dependencies

## 10.3.6

### Patch Changes

- Updated dependencies

## 10.3.5

### Patch Changes

- Updated dependencies

## 10.3.4

### Patch Changes

- Updated dependencies

## 10.3.3

### Patch Changes

- Updated dependencies

## 10.3.2

### Patch Changes

- Updated dependencies

## 10.3.1

### Patch Changes

- Updated dependencies

## 10.3.0

### Minor Changes

- [`c8c64e5781a02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8c64e5781a02) -
  Changed @atlaskit/editor-plugin-synced-block to @atlaskit/editor-plugin-synced-block-prototype

### Patch Changes

- [`1b0b9f3641b0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b0b9f3641b0f) -
  [https://product-fabric.atlassian.net/browse/ED-28272](ED-28272) - cleanup
  platform_editor_system_fake_text_highlight_colour FF
- Updated dependencies

## 10.2.27

### Patch Changes

- Updated dependencies

## 10.2.26

### Patch Changes

- Updated dependencies

## 10.2.25

### Patch Changes

- Updated dependencies

## 10.2.24

### Patch Changes

- Updated dependencies

## 10.2.23

### Patch Changes

- Updated dependencies

## 10.2.22

### Patch Changes

- Updated dependencies

## 10.2.21

### Patch Changes

- Updated dependencies

## 10.2.20

### Patch Changes

- Updated dependencies

## 10.2.19

### Patch Changes

- Updated dependencies

## 10.2.18

### Patch Changes

- Updated dependencies

## 10.2.17

### Patch Changes

- Updated dependencies

## 10.2.16

### Patch Changes

- Updated dependencies

## 10.2.15

### Patch Changes

- Updated dependencies

## 10.2.14

### Patch Changes

- Updated dependencies

## 10.2.13

### Patch Changes

- Updated dependencies

## 10.2.12

### Patch Changes

- Updated dependencies

## 10.2.11

### Patch Changes

- Updated dependencies

## 10.2.10

### Patch Changes

- Updated dependencies

## 10.2.9

### Patch Changes

- Updated dependencies

## 10.2.8

### Patch Changes

- Updated dependencies

## 10.2.7

### Patch Changes

- Updated dependencies

## 10.2.6

### Patch Changes

- Updated dependencies

## 10.2.5

### Patch Changes

- Updated dependencies

## 10.2.4

### Patch Changes

- Updated dependencies

## 10.2.3

### Patch Changes

- Updated dependencies

## 10.2.2

### Patch Changes

- Updated dependencies

## 10.2.1

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`c29118e6ca79d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c29118e6ca79d) -
  ED-28986 create initial version of synced blocks

### Patch Changes

- Updated dependencies

## 10.1.82

### Patch Changes

- Updated dependencies

## 10.1.81

### Patch Changes

- Updated dependencies

## 10.1.80

### Patch Changes

- Updated dependencies

## 10.1.79

### Patch Changes

- Updated dependencies

## 10.1.78

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 10.1.77

### Patch Changes

- Updated dependencies

## 10.1.76

### Patch Changes

- Updated dependencies

## 10.1.75

### Patch Changes

- Updated dependencies

## 10.1.74

### Patch Changes

- Updated dependencies

## 10.1.73

### Patch Changes

- Updated dependencies

## 10.1.72

### Patch Changes

- Updated dependencies

## 10.1.71

### Patch Changes

- Updated dependencies

## 10.1.70

### Patch Changes

- Updated dependencies

## 10.1.69

### Patch Changes

- Updated dependencies

## 10.1.68

### Patch Changes

- Updated dependencies

## 10.1.67

### Patch Changes

- Updated dependencies

## 10.1.66

### Patch Changes

- Updated dependencies

## 10.1.65

### Patch Changes

- Updated dependencies

## 10.1.64

### Patch Changes

- Updated dependencies

## 10.1.63

### Patch Changes

- [`13c698778e3c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c698778e3c6) -
  [ux] Atlaspack version bump
- Updated dependencies

## 10.1.62

### Patch Changes

- Updated dependencies

## 10.1.61

### Patch Changes

- Updated dependencies

## 10.1.60

### Patch Changes

- Updated dependencies

## 10.1.59

### Patch Changes

- Updated dependencies

## 10.1.58

### Patch Changes

- Updated dependencies

## 10.1.57

### Patch Changes

- Updated dependencies

## 10.1.56

### Patch Changes

- Updated dependencies

## 10.1.55

### Patch Changes

- Updated dependencies

## 10.1.54

### Patch Changes

- Updated dependencies

## 10.1.53

### Patch Changes

- Updated dependencies

## 10.1.52

### Patch Changes

- Updated dependencies

## 10.1.51

### Patch Changes

- Updated dependencies

## 10.1.50

### Patch Changes

- Updated dependencies

## 10.1.49

### Patch Changes

- Updated dependencies

## 10.1.48

### Patch Changes

- Updated dependencies

## 10.1.47

### Patch Changes

- Updated dependencies

## 10.1.46

### Patch Changes

- Updated dependencies

## 10.1.45

### Patch Changes

- Updated dependencies

## 10.1.44

### Patch Changes

- Updated dependencies

## 10.1.43

### Patch Changes

- Updated dependencies

## 10.1.42

### Patch Changes

- Updated dependencies

## 10.1.41

### Patch Changes

- [`c930aab37d2a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c930aab37d2a6) -
  ED-28563: Block menu API to register menu items
- Updated dependencies

## 10.1.40

### Patch Changes

- Updated dependencies

## 10.1.39

### Patch Changes

- Updated dependencies

## 10.1.38

### Patch Changes

- Updated dependencies

## 10.1.37

### Patch Changes

- Updated dependencies

## 10.1.36

### Patch Changes

- Updated dependencies

## 10.1.35

### Patch Changes

- Updated dependencies

## 10.1.34

### Patch Changes

- Updated dependencies

## 10.1.33

### Patch Changes

- Updated dependencies

## 10.1.32

### Patch Changes

- Updated dependencies

## 10.1.31

### Patch Changes

- [#197573](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197573)
  [`65dfe86479bb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65dfe86479bb2) -
  EDITOR-1101 Added new package
- Updated dependencies

## 10.1.30

### Patch Changes

- Updated dependencies

## 10.1.29

### Patch Changes

- Updated dependencies

## 10.1.28

### Patch Changes

- Updated dependencies

## 10.1.27

### Patch Changes

- Updated dependencies

## 10.1.26

### Patch Changes

- Updated dependencies

## 10.1.25

### Patch Changes

- Updated dependencies

## 10.1.24

### Patch Changes

- Updated dependencies

## 10.1.23

### Patch Changes

- Updated dependencies

## 10.1.22

### Patch Changes

- Updated dependencies

## 10.1.21

### Patch Changes

- Updated dependencies

## 10.1.20

### Patch Changes

- Updated dependencies

## 10.1.19

### Patch Changes

- Updated dependencies

## 10.1.18

### Patch Changes

- Updated dependencies

## 10.1.17

### Patch Changes

- Updated dependencies

## 10.1.16

### Patch Changes

- [#192090](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192090)
  [`d1a5fb90b8bfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1a5fb90b8bfd) -
  Add editor-plugin-toolbar package, which stores toolbar components and provides an api to register
  them, using editor-toolbar-model libary as state manager. This plugin also renders a new selection
  toolbar based on the new components.
- Updated dependencies

## 10.1.15

### Patch Changes

- Updated dependencies

## 10.1.14

### Patch Changes

- Updated dependencies

## 10.1.13

### Patch Changes

- Updated dependencies

## 10.1.12

### Patch Changes

- Updated dependencies

## 10.1.11

### Patch Changes

- Updated dependencies

## 10.1.10

### Patch Changes

- Updated dependencies

## 10.1.9

### Patch Changes

- Updated dependencies

## 10.1.8

### Patch Changes

- Updated dependencies

## 10.1.7

### Patch Changes

- Updated dependencies

## 10.1.6

### Patch Changes

- Updated dependencies

## 10.1.5

### Patch Changes

- [#191572](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191572)
  [`5ede75934b28c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ede75934b28c) -
  Introduce AI Orchestrator Plugin

## 10.1.4

### Patch Changes

- Updated dependencies

## 10.1.3

### Patch Changes

- Updated dependencies

## 10.1.2

### Patch Changes

- Updated dependencies

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [#190819](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190819)
  [`20420774e83cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20420774e83cc) -
  Include Track chages plugin

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- Updated dependencies

## 10.0.7

### Patch Changes

- Updated dependencies

## 10.0.6

### Patch Changes

- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- Updated dependencies

## 10.0.3

### Patch Changes

- Updated dependencies

## 10.0.2

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Major Changes

- [#188604](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188604)
  [`2447351dcf766`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2447351dcf766) - ##
  What? Remove entry-points to table plugin:
  - `@atlaskit/editor-plugin-table/commands`
  - `@atlaskit/editor-plugin-table/plugin-key`
  - `@atlaskit/editor-plugin-table/ui/consts`
  - `@atlaskit/editor-plugins/table/ui/consts`
  - `@atlaskit/editor-plugins/table/plugin-key`
  - `@atlaskit/editor-plugins/table/commands`

  ## Why?

  These entry-points allow for dangerous practices by directly manipulating internal prosemirror
  state.

  This change should not affect most consumers as these should not be used.

  ## How to update

  Table state can be read and changed via the public plugin interface which is safe and well tested.

  Example:

  ```ts
  // Table actions
  editorApi?.table.actions.insertTable(...);

  // Read the table state
  const tableState = useSharedPluginStateWithSelector(editorApi, ['table'], ({ tableState }) => {
    return { ... };
  })
  ```

### Patch Changes

- Updated dependencies

## 9.4.54

### Patch Changes

- Updated dependencies

## 9.4.53

### Patch Changes

- Updated dependencies

## 9.4.52

### Patch Changes

- Updated dependencies

## 9.4.51

### Patch Changes

- Updated dependencies

## 9.4.50

### Patch Changes

- Updated dependencies

## 9.4.49

### Patch Changes

- Updated dependencies

## 9.4.48

### Patch Changes

- Updated dependencies

## 9.4.47

### Patch Changes

- Updated dependencies

## 9.4.46

### Patch Changes

- Updated dependencies

## 9.4.45

### Patch Changes

- Updated dependencies

## 9.4.44

### Patch Changes

- Updated dependencies

## 9.4.43

### Patch Changes

- [#185513](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185513)
  [`ee3b4336e4aa9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee3b4336e4aa9) -
  ED-28408 clean up fg platform_editor_find_and_replace_magenta_match
- Updated dependencies

## 9.4.42

### Patch Changes

- Updated dependencies

## 9.4.41

### Patch Changes

- Updated dependencies

## 9.4.40

### Patch Changes

- [#180962](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180962)
  [`1aa3eabc00314`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1aa3eabc00314) -
  ED-28376 clean up usage of !important in find and replace styles
- Updated dependencies

## 9.4.39

### Patch Changes

- Updated dependencies

## 9.4.38

### Patch Changes

- Updated dependencies

## 9.4.37

### Patch Changes

- Updated dependencies

## 9.4.36

### Patch Changes

- Updated dependencies

## 9.4.35

### Patch Changes

- Updated dependencies

## 9.4.34

### Patch Changes

- Updated dependencies

## 9.4.33

### Patch Changes

- Updated dependencies

## 9.4.32

### Patch Changes

- Updated dependencies

## 9.4.31

### Patch Changes

- Updated dependencies

## 9.4.30

### Patch Changes

- Updated dependencies

## 9.4.29

### Patch Changes

- Updated dependencies

## 9.4.28

### Patch Changes

- Updated dependencies

## 9.4.27

### Patch Changes

- Updated dependencies

## 9.4.26

### Patch Changes

- Updated dependencies

## 9.4.25

### Patch Changes

- [#172541](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172541)
  [`6da45cbd2c77f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6da45cbd2c77f) -
  clean up FF for batch media update attributes
- Updated dependencies

## 9.4.24

### Patch Changes

- Updated dependencies

## 9.4.23

### Patch Changes

- Updated dependencies

## 9.4.22

### Patch Changes

- Updated dependencies

## 9.4.21

### Patch Changes

- Updated dependencies

## 9.4.20

### Patch Changes

- Updated dependencies

## 9.4.19

### Patch Changes

- Updated dependencies

## 9.4.18

### Patch Changes

- Updated dependencies

## 9.4.17

### Patch Changes

- Updated dependencies

## 9.4.16

### Patch Changes

- Updated dependencies

## 9.4.15

### Patch Changes

- Updated dependencies

## 9.4.14

### Patch Changes

- Updated dependencies

## 9.4.13

### Patch Changes

- Updated dependencies

## 9.4.12

### Patch Changes

- Updated dependencies

## 9.4.11

### Patch Changes

- [#179882](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179882)
  [`fe56fd0f3672a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe56fd0f3672a) -
  [ux] ED-28404 change find and replace match colours from yellow to magenta
- Updated dependencies

## 9.4.10

### Patch Changes

- Updated dependencies

## 9.4.9

### Patch Changes

- Updated dependencies

## 9.4.8

### Patch Changes

- Updated dependencies

## 9.4.7

### Patch Changes

- Updated dependencies

## 9.4.6

### Patch Changes

- Updated dependencies

## 9.4.5

### Patch Changes

- Updated dependencies

## 9.4.4

### Patch Changes

- Updated dependencies

## 9.4.3

### Patch Changes

- Updated dependencies

## 9.4.2

### Patch Changes

- Updated dependencies

## 9.4.1

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [#175370](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175370)
  [`fb5f9531ef9d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb5f9531ef9d8) -
  [ux] [ED-27956] this PR is adding support for Find with expand titles and updating the search
  match styles behind the experiment `platform_editor_find_and_replace_improvements`

### Patch Changes

- Updated dependencies

## 9.3.1

### Patch Changes

- Updated dependencies

## 9.3.0

### Minor Changes

- [#177117](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177117)
  [`49ae44aea25fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49ae44aea25fc) -
  Add new styles for inline nodes for find and replace, include these in block node checks

### Patch Changes

- Updated dependencies

## 9.2.20

### Patch Changes

- Updated dependencies

## 9.2.19

### Patch Changes

- Updated dependencies

## 9.2.18

### Patch Changes

- Updated dependencies

## 9.2.17

### Patch Changes

- Updated dependencies

## 9.2.16

### Patch Changes

- Updated dependencies

## 9.2.15

### Patch Changes

- Updated dependencies

## 9.2.14

### Patch Changes

- Updated dependencies

## 9.2.13

### Patch Changes

- Updated dependencies

## 9.2.12

### Patch Changes

- Updated dependencies

## 9.2.11

### Patch Changes

- Updated dependencies

## 9.2.10

### Patch Changes

- Updated dependencies

## 9.2.9

### Patch Changes

- Updated dependencies

## 9.2.8

### Patch Changes

- Updated dependencies

## 9.2.7

### Patch Changes

- Updated dependencies

## 9.2.6

### Patch Changes

- Updated dependencies

## 9.2.5

### Patch Changes

- Updated dependencies

## 9.2.4

### Patch Changes

- Updated dependencies

## 9.2.3

### Patch Changes

- Updated dependencies

## 9.2.2

### Patch Changes

- Updated dependencies

## 9.2.1

### Patch Changes

- Updated dependencies

## 9.2.0

### Minor Changes

- [#170958](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170958)
  [`0b7ee494d452a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b7ee494d452a) -
  [ux] Update fake text-selection styles to use system highlight colours (behind feature gate)

### Patch Changes

- Updated dependencies

## 9.1.59

### Patch Changes

- Updated dependencies

## 9.1.58

### Patch Changes

- Updated dependencies

## 9.1.57

### Patch Changes

- Updated dependencies

## 9.1.56

### Patch Changes

- Updated dependencies

## 9.1.55

### Patch Changes

- Updated dependencies

## 9.1.54

### Patch Changes

- Updated dependencies

## 9.1.53

### Patch Changes

- Updated dependencies

## 9.1.52

### Patch Changes

- Updated dependencies

## 9.1.51

### Patch Changes

- Updated dependencies

## 9.1.50

### Patch Changes

- Updated dependencies

## 9.1.49

### Patch Changes

- Updated dependencies

## 9.1.48

### Patch Changes

- Updated dependencies

## 9.1.47

### Patch Changes

- Updated dependencies

## 9.1.46

### Patch Changes

- Updated dependencies

## 9.1.45

### Patch Changes

- Updated dependencies

## 9.1.44

### Patch Changes

- Updated dependencies

## 9.1.43

### Patch Changes

- Updated dependencies

## 9.1.42

### Patch Changes

- Updated dependencies

## 9.1.41

### Patch Changes

- Updated dependencies

## 9.1.40

### Patch Changes

- Updated dependencies

## 9.1.39

### Patch Changes

- Updated dependencies

## 9.1.38

### Patch Changes

- Updated dependencies

## 9.1.37

### Patch Changes

- Updated dependencies

## 9.1.36

### Patch Changes

- Updated dependencies

## 9.1.35

### Patch Changes

- Updated dependencies

## 9.1.34

### Patch Changes

- Updated dependencies

## 9.1.33

### Patch Changes

- Updated dependencies

## 9.1.32

### Patch Changes

- Updated dependencies

## 9.1.31

### Patch Changes

- Updated dependencies

## 9.1.30

### Patch Changes

- Updated dependencies

## 9.1.29

### Patch Changes

- Updated dependencies

## 9.1.28

### Patch Changes

- Updated dependencies

## 9.1.27

### Patch Changes

- Updated dependencies

## 9.1.26

### Patch Changes

- Updated dependencies

## 9.1.25

### Patch Changes

- Updated dependencies

## 9.1.24

### Patch Changes

- Updated dependencies

## 9.1.23

### Patch Changes

- Updated dependencies

## 9.1.22

### Patch Changes

- Updated dependencies

## 9.1.21

### Patch Changes

- Updated dependencies

## 9.1.20

### Patch Changes

- Updated dependencies

## 9.1.19

### Patch Changes

- Updated dependencies

## 9.1.18

### Patch Changes

- Updated dependencies

## 9.1.17

### Patch Changes

- Updated dependencies

## 9.1.16

### Patch Changes

- Updated dependencies

## 9.1.15

### Patch Changes

- Updated dependencies

## 9.1.14

### Patch Changes

- Updated dependencies

## 9.1.13

### Patch Changes

- Updated dependencies

## 9.1.12

### Patch Changes

- Updated dependencies

## 9.1.11

### Patch Changes

- Updated dependencies

## 9.1.10

### Patch Changes

- Updated dependencies

## 9.1.9

### Patch Changes

- Updated dependencies

## 9.1.8

### Patch Changes

- Updated dependencies

## 9.1.7

### Patch Changes

- Updated dependencies

## 9.1.6

### Patch Changes

- Updated dependencies

## 9.1.5

### Patch Changes

- Updated dependencies

## 9.1.4

### Patch Changes

- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [#160537](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160537)
  [`dfcf43297ec3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfcf43297ec3e) -
  [EDITOR-813] Add editor-plugin-ncs-step-metrics

### Patch Changes

- Updated dependencies

## 9.0.4

### Patch Changes

- Updated dependencies

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- Updated dependencies

## 9.0.0

### Major Changes

- [#159655](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159655)
  [`24f8c627d50f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24f8c627d50f2) - ##
  WHAT? Remove experimental graceful edit mode from view mode plugin and associated props.

  ## WHY?

  This experiment is being cleaned up and we are no longer proceeding in this direction.

  ## HOW to adjust?

  This experiment was only enabled for Confluence and should not have been enabled in other places.
  If for some reason any of the following props/state/methdos were used please remove them:
  - isConsumption
  - contentMode
  - initialContentMode
  - updateContentMode

### Patch Changes

- Updated dependencies

## 8.5.29

### Patch Changes

- Updated dependencies

## 8.5.28

### Patch Changes

- [#159390](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159390)
  [`cc1d530fb6ed2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc1d530fb6ed2) -
  [ux] [ED-28074] Fix media selection state and remove css-based targeting
- Updated dependencies

## 8.5.27

### Patch Changes

- Updated dependencies

## 8.5.26

### Patch Changes

- Updated dependencies

## 8.5.25

### Patch Changes

- Updated dependencies

## 8.5.24

### Patch Changes

- Updated dependencies

## 8.5.23

### Patch Changes

- Updated dependencies

## 8.5.22

### Patch Changes

- Updated dependencies

## 8.5.21

### Patch Changes

- Updated dependencies

## 8.5.20

### Patch Changes

- Updated dependencies

## 8.5.19

### Patch Changes

- Updated dependencies

## 8.5.18

### Patch Changes

- Updated dependencies

## 8.5.17

### Patch Changes

- Updated dependencies

## 8.5.16

### Patch Changes

- Updated dependencies

## 8.5.15

### Patch Changes

- Updated dependencies

## 8.5.14

### Patch Changes

- Updated dependencies

## 8.5.13

### Patch Changes

- Updated dependencies

## 8.5.12

### Patch Changes

- Updated dependencies

## 8.5.11

### Patch Changes

- Updated dependencies

## 8.5.10

### Patch Changes

- Updated dependencies

## 8.5.9

### Patch Changes

- Updated dependencies

## 8.5.8

### Patch Changes

- Updated dependencies

## 8.5.7

### Patch Changes

- Updated dependencies

## 8.5.6

### Patch Changes

- Updated dependencies

## 8.5.5

### Patch Changes

- Updated dependencies

## 8.5.4

### Patch Changes

- Updated dependencies

## 8.5.3

### Patch Changes

- Updated dependencies

## 8.5.2

### Patch Changes

- Updated dependencies

## 8.5.1

### Patch Changes

- Updated dependencies

## 8.5.0

### Minor Changes

- [#150264](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150264)
  [`f714a99eb7641`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f714a99eb7641) -
  ED-27284 add user-preferences plugin

### Patch Changes

- Updated dependencies

## 8.4.28

### Patch Changes

- Updated dependencies

## 8.4.27

### Patch Changes

- Updated dependencies

## 8.4.26

### Patch Changes

- Updated dependencies

## 8.4.25

### Patch Changes

- Updated dependencies

## 8.4.24

### Patch Changes

- Updated dependencies

## 8.4.23

### Patch Changes

- Updated dependencies

## 8.4.22

### Patch Changes

- Updated dependencies

## 8.4.21

### Patch Changes

- Updated dependencies

## 8.4.20

### Patch Changes

- Updated dependencies

## 8.4.19

### Patch Changes

- Updated dependencies

## 8.4.18

### Patch Changes

- Updated dependencies

## 8.4.17

### Patch Changes

- Updated dependencies

## 8.4.16

### Patch Changes

- Updated dependencies

## 8.4.15

### Patch Changes

- Updated dependencies

## 8.4.14

### Patch Changes

- Updated dependencies

## 8.4.13

### Patch Changes

- Updated dependencies

## 8.4.12

### Patch Changes

- Updated dependencies

## 8.4.11

### Patch Changes

- Updated dependencies

## 8.4.10

### Patch Changes

- Updated dependencies

## 8.4.9

### Patch Changes

- Updated dependencies

## 8.4.8

### Patch Changes

- Updated dependencies

## 8.4.7

### Patch Changes

- Updated dependencies

## 8.4.6

### Patch Changes

- Updated dependencies

## 8.4.5

### Patch Changes

- Updated dependencies

## 8.4.4

### Patch Changes

- Updated dependencies

## 8.4.3

### Patch Changes

- Updated dependencies

## 8.4.2

### Patch Changes

- Updated dependencies

## 8.4.1

### Patch Changes

- Updated dependencies

## 8.4.0

### Minor Changes

- [#149226](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149226)
  [`a92babbc8695e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a92babbc8695e) -
  [https://product-fabric.atlassian.net/browse/ED-27660](ED-27660) - move editor loom plugin options
  to @atlassian/confluence-presets

### Patch Changes

- Updated dependencies

## 8.3.16

### Patch Changes

- Updated dependencies

## 8.3.15

### Patch Changes

- Updated dependencies

## 8.3.14

### Patch Changes

- [#146979](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146979)
  [`5cea1d6e69c56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cea1d6e69c56) -
  ED-27655: Moving annotation plugin options from confluence's full page editor preset to the
  confluence-presets.
- Updated dependencies

## 8.3.13

### Patch Changes

- Updated dependencies

## 8.3.12

### Patch Changes

- Updated dependencies

## 8.3.11

### Patch Changes

- Updated dependencies

## 8.3.10

### Patch Changes

- Updated dependencies

## 8.3.9

### Patch Changes

- Updated dependencies

## 8.3.8

### Patch Changes

- Updated dependencies

## 8.3.7

### Patch Changes

- Updated dependencies

## 8.3.6

### Patch Changes

- Updated dependencies

## 8.3.5

### Patch Changes

- Updated dependencies

## 8.3.4

### Patch Changes

- Updated dependencies

## 8.3.3

### Patch Changes

- Updated dependencies

## 8.3.2

### Patch Changes

- Updated dependencies

## 8.3.1

### Patch Changes

- Updated dependencies

## 8.3.0

### Minor Changes

- [#145336](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145336)
  [`7c22413232131`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c22413232131) -
  [https://product-fabric.atlassian.net/browse/ED-27657](ED-27657) - move the `mentions` and
  `tasksAndDecisions` plugins configuration to `@atlassian/confluence-presets` package

### Patch Changes

- Updated dependencies

## 8.2.16

### Patch Changes

- Updated dependencies

## 8.2.15

### Patch Changes

- Updated dependencies

## 8.2.14

### Patch Changes

- Updated dependencies

## 8.2.13

### Patch Changes

- Updated dependencies

## 8.2.12

### Patch Changes

- Updated dependencies

## 8.2.11

### Patch Changes

- Updated dependencies

## 8.2.10

### Patch Changes

- Updated dependencies

## 8.2.9

### Patch Changes

- Updated dependencies

## 8.2.8

### Patch Changes

- Updated dependencies

## 8.2.7

### Patch Changes

- Updated dependencies

## 8.2.6

### Patch Changes

- Updated dependencies

## 8.2.5

### Patch Changes

- Updated dependencies

## 8.2.4

### Patch Changes

- Updated dependencies

## 8.2.3

### Patch Changes

- Updated dependencies

## 8.2.2

### Patch Changes

- Updated dependencies

## 8.2.1

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [#141095](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141095)
  [`5f0694bcf5c1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f0694bcf5c1f) -
  Add UserIntentPlugin as an optional dependency, and add its corresponding package as package
  dependency

### Patch Changes

- Updated dependencies

## 8.1.14

### Patch Changes

- Updated dependencies

## 8.1.13

### Patch Changes

- Updated dependencies

## 8.1.12

### Patch Changes

- [#140394](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140394)
  [`aa5fe04b853bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa5fe04b853bf) -
  [ED-27253] Introduce interaction plugin to track first interaction on page
- Updated dependencies

## 8.1.11

### Patch Changes

- Updated dependencies

## 8.1.10

### Patch Changes

- Updated dependencies

## 8.1.9

### Patch Changes

- Updated dependencies

## 8.1.8

### Patch Changes

- Updated dependencies

## 8.1.7

### Patch Changes

- Updated dependencies

## 8.1.6

### Patch Changes

- Updated dependencies

## 8.1.5

### Patch Changes

- Updated dependencies

## 8.1.4

### Patch Changes

- Updated dependencies

## 8.1.3

### Patch Changes

- Updated dependencies

## 8.1.2

### Patch Changes

- Updated dependencies

## 8.1.1

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [#134613](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134613)
  [`be20cc186939b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be20cc186939b) -
  ED-26247 Remove feature flag platform_media_extended_resize_experience and replace it with a new
  media prop which defaults to false allowPixelResizing

### Patch Changes

- Updated dependencies

## 8.0.115

### Patch Changes

- Updated dependencies

## 8.0.114

### Patch Changes

- Updated dependencies

## 8.0.113

### Patch Changes

- Updated dependencies

## 8.0.112

### Patch Changes

- Updated dependencies

## 8.0.111

### Patch Changes

- Updated dependencies

## 8.0.110

### Patch Changes

- Updated dependencies

## 8.0.109

### Patch Changes

- Updated dependencies

## 8.0.108

### Patch Changes

- Updated dependencies

## 8.0.107

### Patch Changes

- Updated dependencies

## 8.0.106

### Patch Changes

- Updated dependencies

## 8.0.105

### Patch Changes

- Updated dependencies

## 8.0.104

### Patch Changes

- Updated dependencies

## 8.0.103

### Patch Changes

- Updated dependencies

## 8.0.102

### Patch Changes

- Updated dependencies

## 8.0.101

### Patch Changes

- Updated dependencies

## 8.0.100

### Patch Changes

- Updated dependencies

## 8.0.99

### Patch Changes

- Updated dependencies

## 8.0.98

### Patch Changes

- Updated dependencies

## 8.0.97

### Patch Changes

- Updated dependencies

## 8.0.96

### Patch Changes

- Updated dependencies

## 8.0.95

### Patch Changes

- Updated dependencies

## 8.0.94

### Patch Changes

- Updated dependencies

## 8.0.93

### Patch Changes

- Updated dependencies

## 8.0.92

### Patch Changes

- Updated dependencies

## 8.0.91

### Patch Changes

- Updated dependencies

## 8.0.90

### Patch Changes

- Updated dependencies

## 8.0.89

### Patch Changes

- Updated dependencies

## 8.0.88

### Patch Changes

- Updated dependencies

## 8.0.87

### Patch Changes

- Updated dependencies

## 8.0.86

### Patch Changes

- Updated dependencies

## 8.0.85

### Patch Changes

- Updated dependencies

## 8.0.84

### Patch Changes

- Updated dependencies

## 8.0.83

### Patch Changes

- Updated dependencies

## 8.0.82

### Patch Changes

- Updated dependencies

## 8.0.81

### Patch Changes

- Updated dependencies

## 8.0.80

### Patch Changes

- Updated dependencies

## 8.0.79

### Patch Changes

- Updated dependencies

## 8.0.78

### Patch Changes

- Updated dependencies

## 8.0.77

### Patch Changes

- Updated dependencies

## 8.0.76

### Patch Changes

- Updated dependencies

## 8.0.75

### Patch Changes

- Updated dependencies

## 8.0.74

### Patch Changes

- Updated dependencies

## 8.0.73

### Patch Changes

- Updated dependencies

## 8.0.72

### Patch Changes

- Updated dependencies

## 8.0.71

### Patch Changes

- Updated dependencies

## 8.0.70

### Patch Changes

- Updated dependencies

## 8.0.69

### Patch Changes

- Updated dependencies

## 8.0.68

### Patch Changes

- Updated dependencies

## 8.0.67

### Patch Changes

- Updated dependencies

## 8.0.66

### Patch Changes

- Updated dependencies

## 8.0.65

### Patch Changes

- Updated dependencies

## 8.0.64

### Patch Changes

- Updated dependencies

## 8.0.63

### Patch Changes

- Updated dependencies

## 8.0.62

### Patch Changes

- Updated dependencies

## 8.0.61

### Patch Changes

- Updated dependencies

## 8.0.60

### Patch Changes

- Updated dependencies

## 8.0.59

### Patch Changes

- Updated dependencies

## 8.0.58

### Patch Changes

- Updated dependencies

## 8.0.57

### Patch Changes

- Updated dependencies

## 8.0.56

### Patch Changes

- Updated dependencies

## 8.0.55

### Patch Changes

- Updated dependencies

## 8.0.54

### Patch Changes

- Updated dependencies

## 8.0.53

### Patch Changes

- Updated dependencies

## 8.0.52

### Patch Changes

- Updated dependencies

## 8.0.51

### Patch Changes

- Updated dependencies

## 8.0.50

### Patch Changes

- Updated dependencies

## 8.0.49

### Patch Changes

- Updated dependencies

## 8.0.48

### Patch Changes

- Updated dependencies

## 8.0.47

### Patch Changes

- Updated dependencies

## 8.0.46

### Patch Changes

- Updated dependencies

## 8.0.45

### Patch Changes

- Updated dependencies

## 8.0.44

### Patch Changes

- Updated dependencies

## 8.0.43

### Patch Changes

- Updated dependencies

## 8.0.42

### Patch Changes

- Updated dependencies

## 8.0.41

### Patch Changes

- Updated dependencies

## 8.0.40

### Patch Changes

- Updated dependencies

## 8.0.39

### Patch Changes

- Updated dependencies

## 8.0.38

### Patch Changes

- Updated dependencies

## 8.0.37

### Patch Changes

- [#126775](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126775)
  [`107e9ad312936`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/107e9ad312936) -
  [EDSD-728] Create a dummy change to force a new package version
- Updated dependencies

## 8.0.36

### Patch Changes

- Updated dependencies

## 8.0.35

### Patch Changes

- Updated dependencies

## 8.0.34

### Patch Changes

- Updated dependencies

## 8.0.33

### Patch Changes

- Updated dependencies

## 8.0.32

### Patch Changes

- Updated dependencies

## 8.0.31

### Patch Changes

- Updated dependencies

## 8.0.30

### Patch Changes

- Updated dependencies

## 8.0.29

### Patch Changes

- Updated dependencies

## 8.0.28

### Patch Changes

- Updated dependencies

## 8.0.27

### Patch Changes

- Updated dependencies

## 8.0.26

### Patch Changes

- Updated dependencies

## 8.0.25

### Patch Changes

- Updated dependencies

## 8.0.24

### Patch Changes

- Updated dependencies

## 8.0.23

### Patch Changes

- Updated dependencies

## 8.0.22

### Patch Changes

- Updated dependencies

## 8.0.21

### Patch Changes

- Updated dependencies

## 8.0.20

### Patch Changes

- Updated dependencies

## 8.0.19

### Patch Changes

- Updated dependencies

## 8.0.18

### Patch Changes

- Updated dependencies

## 8.0.17

### Patch Changes

- Updated dependencies

## 8.0.16

### Patch Changes

- [#120385](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120385)
  [`0974c164df21e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0974c164df21e) -
  [ux] ED-26440 minor cosmetic updates to selection extension plugin
- Updated dependencies

## 8.0.15

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

- [#119729](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119729)
  [`beae885f06562`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beae885f06562) -
  ED-26710 add analytics events to selection extension plugin
- Updated dependencies

## 8.0.13

### Patch Changes

- Updated dependencies

## 8.0.12

### Patch Changes

- Updated dependencies

## 8.0.11

### Patch Changes

- Updated dependencies

## 8.0.10

### Patch Changes

- Updated dependencies

## 8.0.9

### Patch Changes

- Updated dependencies

## 8.0.8

### Patch Changes

- Updated dependencies

## 8.0.7

### Patch Changes

- Updated dependencies

## 8.0.6

### Patch Changes

- Updated dependencies

## 8.0.5

### Patch Changes

- Updated dependencies

## 8.0.4

### Patch Changes

- Updated dependencies

## 8.0.3

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

### Patch Changes

- Updated dependencies

## 7.2.42

### Patch Changes

- Updated dependencies

## 7.2.41

### Patch Changes

- Updated dependencies

## 7.2.40

### Patch Changes

- Updated dependencies

## 7.2.39

### Patch Changes

- Updated dependencies

## 7.2.38

### Patch Changes

- Updated dependencies

## 7.2.37

### Patch Changes

- Updated dependencies

## 7.2.36

### Patch Changes

- Updated dependencies

## 7.2.35

### Patch Changes

- Updated dependencies

## 7.2.34

### Patch Changes

- Updated dependencies

## 7.2.33

### Patch Changes

- Updated dependencies

## 7.2.32

### Patch Changes

- Updated dependencies

## 7.2.31

### Patch Changes

- Updated dependencies

## 7.2.30

### Patch Changes

- Updated dependencies

## 7.2.29

### Patch Changes

- Updated dependencies

## 7.2.28

### Patch Changes

- Updated dependencies

## 7.2.27

### Patch Changes

- Updated dependencies

## 7.2.26

### Patch Changes

- Updated dependencies

## 7.2.25

### Patch Changes

- Updated dependencies

## 7.2.24

### Patch Changes

- Updated dependencies

## 7.2.23

### Patch Changes

- Updated dependencies

## 7.2.22

### Patch Changes

- Updated dependencies

## 7.2.21

### Patch Changes

- Updated dependencies

## 7.2.20

### Patch Changes

- Updated dependencies

## 7.2.19

### Patch Changes

- Updated dependencies

## 7.2.18

### Patch Changes

- Updated dependencies

## 7.2.17

### Patch Changes

- Updated dependencies

## 7.2.16

### Patch Changes

- Updated dependencies

## 7.2.15

### Patch Changes

- Updated dependencies

## 7.2.14

### Patch Changes

- Updated dependencies

## 7.2.13

### Patch Changes

- Updated dependencies

## 7.2.12

### Patch Changes

- Updated dependencies

## 7.2.11

### Patch Changes

- Updated dependencies

## 7.2.10

### Patch Changes

- Updated dependencies

## 7.2.9

### Patch Changes

- Updated dependencies

## 7.2.8

### Patch Changes

- Updated dependencies

## 7.2.7

### Patch Changes

- Updated dependencies

## 7.2.6

### Patch Changes

- Updated dependencies

## 7.2.5

### Patch Changes

- Updated dependencies

## 7.2.4

### Patch Changes

- Updated dependencies

## 7.2.3

### Patch Changes

- Updated dependencies

## 7.2.2

### Patch Changes

- Updated dependencies

## 7.2.1

### Patch Changes

- Updated dependencies

## 7.2.0

### Minor Changes

- [#107474](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107474)
  [`5b698c7925d2b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b698c7925d2b) -
  [ux] ED-26365 first release of editor-plugin-selection-extension

### Patch Changes

- Updated dependencies

## 7.1.10

### Patch Changes

- Updated dependencies

## 7.1.9

### Patch Changes

- Updated dependencies

## 7.1.8

### Patch Changes

- Updated dependencies

## 7.1.7

### Patch Changes

- Updated dependencies

## 7.1.6

### Patch Changes

- Updated dependencies

## 7.1.5

### Patch Changes

- Updated dependencies

## 7.1.4

### Patch Changes

- Updated dependencies

## 7.1.3

### Patch Changes

- Updated dependencies

## 7.1.2

### Patch Changes

- [#108797](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108797)
  [`9a3f165bc940b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9a3f165bc940b) -
  tidy up feature flag confluence_frontend_editor_custom_presets
- Updated dependencies

## 7.1.1

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 7.0.12

### Patch Changes

- Updated dependencies

## 7.0.11

### Patch Changes

- Updated dependencies

## 7.0.10

### Patch Changes

- Updated dependencies

## 7.0.9

### Patch Changes

- Updated dependencies

## 7.0.8

### Patch Changes

- [#107139](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107139)
  [`3721ee9d53429`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3721ee9d53429) -
  [ux] ED-26378 Editor Implementation - Clean up previous project FF in blockQuote
- Updated dependencies

## 7.0.7

### Patch Changes

- Updated dependencies

## 7.0.6

### Patch Changes

- Updated dependencies

## 7.0.5

### Patch Changes

- Updated dependencies

## 7.0.4

### Patch Changes

- Updated dependencies

## 7.0.3

### Patch Changes

- Updated dependencies

## 7.0.2

### Patch Changes

- Updated dependencies

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Major Changes

- [#105005](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105005)
  [`9f78969695182`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f78969695182) -
  Removing advanced code block plugin entry point as it is still experimental

### Patch Changes

- [#103370](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103370)
  [`c121c95a0cf37`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c121c95a0cf37) -
  Cleanup feature flag enable_datasource_react_sweet_state to always use react sweet state for
  powering datasources
- Updated dependencies

## 6.4.22

### Patch Changes

- Updated dependencies

## 6.4.21

### Patch Changes

- Updated dependencies

## 6.4.20

### Patch Changes

- Updated dependencies

## 6.4.19

### Patch Changes

- Updated dependencies

## 6.4.18

### Patch Changes

- Updated dependencies

## 6.4.17

### Patch Changes

- Updated dependencies

## 6.4.16

### Patch Changes

- Updated dependencies

## 6.4.15

### Patch Changes

- Updated dependencies

## 6.4.14

### Patch Changes

- Updated dependencies

## 6.4.13

### Patch Changes

- Updated dependencies

## 6.4.12

### Patch Changes

- Updated dependencies

## 6.4.11

### Patch Changes

- Updated dependencies

## 6.4.10

### Patch Changes

- Updated dependencies

## 6.4.9

### Patch Changes

- Updated dependencies

## 6.4.8

### Patch Changes

- Updated dependencies

## 6.4.7

### Patch Changes

- Updated dependencies

## 6.4.6

### Patch Changes

- Updated dependencies

## 6.4.5

### Patch Changes

- Updated dependencies

## 6.4.4

### Patch Changes

- Updated dependencies

## 6.4.3

### Patch Changes

- Updated dependencies

## 6.4.2

### Patch Changes

- Updated dependencies

## 6.4.1

### Patch Changes

- Updated dependencies

## 6.4.0

### Minor Changes

- [#100173](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100173)
  [`ab687f83ea47e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab687f83ea47e) -
  ED-26142 Set up metrics plugin for measuring efficiency and effectiveness in editor

### Patch Changes

- Updated dependencies

## 6.3.1

### Patch Changes

- Updated dependencies

## 6.3.0

### Minor Changes

- [#100411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100411)
  [`14499ab145534`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14499ab145534) -
  [ux] Introduces advanced code block as per:
  https://hello.atlassian.net/wiki/spaces/EDITOR/pages/4632293323/Editor+RFC+063+Advanced+code+blocks.
  This can be added to an existing editor preset to enrich the code block experience with syntax
  highlighting and can be extended for other features via CodeMirror extensions (ie. autocompletion,
  code folding etc.).

### Patch Changes

- Updated dependencies

## 6.2.7

### Patch Changes

- Updated dependencies

## 6.2.6

### Patch Changes

- Updated dependencies

## 6.2.5

### Patch Changes

- Updated dependencies

## 6.2.4

### Patch Changes

- Updated dependencies

## 6.2.3

### Patch Changes

- Updated dependencies

## 6.2.2

### Patch Changes

- Updated dependencies

## 6.2.1

### Patch Changes

- Updated dependencies

## 6.2.0

### Minor Changes

- [#101768](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101768)
  [`071c13f4f064f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/071c13f4f064f) -
  Added mediaShallowCopyScope to editor to enable the deep copying of media from different editor
  even within the same Context

### Patch Changes

- Updated dependencies

## 6.1.28

### Patch Changes

- Updated dependencies

## 6.1.27

### Patch Changes

- Updated dependencies

## 6.1.26

### Patch Changes

- Updated dependencies

## 6.1.25

### Patch Changes

- Updated dependencies

## 6.1.24

### Patch Changes

- Updated dependencies

## 6.1.23

### Patch Changes

- Updated dependencies

## 6.1.22

### Patch Changes

- Updated dependencies

## 6.1.21

### Patch Changes

- Updated dependencies

## 6.1.20

### Patch Changes

- Updated dependencies

## 6.1.19

### Patch Changes

- Updated dependencies

## 6.1.18

### Patch Changes

- Updated dependencies

## 6.1.17

### Patch Changes

- Updated dependencies

## 6.1.16

### Patch Changes

- Updated dependencies

## 6.1.15

### Patch Changes

- Updated dependencies

## 6.1.14

### Patch Changes

- Updated dependencies

## 6.1.13

### Patch Changes

- Updated dependencies

## 6.1.12

### Patch Changes

- Updated dependencies

## 6.1.11

### Patch Changes

- Updated dependencies

## 6.1.10

### Patch Changes

- Updated dependencies

## 6.1.9

### Patch Changes

- Updated dependencies

## 6.1.8

### Patch Changes

- [#96689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96689)
  [`8645e341567ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8645e341567ea) -
  updated image upload plugin to EES003
- Updated dependencies

## 6.1.7

### Patch Changes

- Updated dependencies

## 6.1.6

### Patch Changes

- Updated dependencies

## 6.1.5

### Patch Changes

- Updated dependencies

## 6.1.4

### Patch Changes

- Updated dependencies

## 6.1.3

### Patch Changes

- Updated dependencies

## 6.1.2

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [#98971](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98971)
  [`1af472c6db66f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1af472c6db66f) -
  Remove platform_editor_context_panel_support_multiple fg

### Patch Changes

- Updated dependencies

## 6.0.2

### Patch Changes

- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Major Changes

- [#98576](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98576)
  [`fb72f1550d5f1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb72f1550d5f1) -
  Removed external re-export from entry file:

  @atlaskit/editor-plugin-width:
  - type `WidthPluginState` -> Use type `EditorContainerWidth` from `@atlaskit/editor-common/types`
    instead

### Patch Changes

- Updated dependencies

## 5.9.26

### Patch Changes

- Updated dependencies

## 5.9.25

### Patch Changes

- Updated dependencies

## 5.9.24

### Patch Changes

- Updated dependencies

## 5.9.23

### Patch Changes

- Updated dependencies

## 5.9.22

### Patch Changes

- Updated dependencies

## 5.9.21

### Patch Changes

- Updated dependencies

## 5.9.20

### Patch Changes

- Updated dependencies

## 5.9.19

### Patch Changes

- Updated dependencies

## 5.9.18

### Patch Changes

- Updated dependencies

## 5.9.17

### Patch Changes

- Updated dependencies

## 5.9.16

### Patch Changes

- Updated dependencies

## 5.9.15

### Patch Changes

- Updated dependencies

## 5.9.14

### Patch Changes

- Updated dependencies

## 5.9.13

### Patch Changes

- Updated dependencies

## 5.9.12

### Patch Changes

- Updated dependencies

## 5.9.11

### Patch Changes

- Updated dependencies

## 5.9.10

### Patch Changes

- Updated dependencies

## 5.9.9

### Patch Changes

- Updated dependencies

## 5.9.8

### Patch Changes

- [#179495](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179495)
  [`5df4aaaa16713`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5df4aaaa16713) -
  [ux] Fixed resizing issue when layout is stacked on a narrow screen and resizer item gets
  min-width bigger than max-width.
- Updated dependencies

## 5.9.7

### Patch Changes

- Updated dependencies

## 5.9.6

### Patch Changes

- Updated dependencies

## 5.9.5

### Patch Changes

- Updated dependencies

## 5.9.4

### Patch Changes

- Updated dependencies

## 5.9.3

### Patch Changes

- Updated dependencies

## 5.9.2

### Patch Changes

- Updated dependencies

## 5.9.1

### Patch Changes

- Updated dependencies

## 5.9.0

### Minor Changes

- [#178022](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178022)
  [`34c30d3598c59`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/34c30d3598c59) -
  [ED-25936] Editor Plugin to abort UFO TTVC on user interaction

### Patch Changes

- Updated dependencies

## 5.8.36

### Patch Changes

- Updated dependencies

## 5.8.35

### Patch Changes

- [#177206](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177206)
  [`8584b1acd8d81`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8584b1acd8d81) -
  updated indentation plugin to meet EES 003
- Updated dependencies

## 5.8.34

### Patch Changes

- [#177216](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177216)
  [`92df986420bc1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/92df986420bc1) -
  updated insert block plugin to EES 003
- Updated dependencies

## 5.8.33

### Patch Changes

- Updated dependencies

## 5.8.32

### Patch Changes

- Updated dependencies

## 5.8.31

### Patch Changes

- Updated dependencies

## 5.8.30

### Patch Changes

- Updated dependencies

## 5.8.29

### Patch Changes

- Updated dependencies

## 5.8.28

### Patch Changes

- Updated dependencies

## 5.8.27

### Patch Changes

- Updated dependencies

## 5.8.26

### Patch Changes

- Updated dependencies

## 5.8.25

### Patch Changes

- Updated dependencies

## 5.8.24

### Patch Changes

- Updated dependencies

## 5.8.23

### Patch Changes

- Updated dependencies

## 5.8.22

### Patch Changes

- Updated dependencies

## 5.8.21

### Patch Changes

- Updated dependencies

## 5.8.20

### Patch Changes

- Updated dependencies

## 5.8.19

### Patch Changes

- Updated dependencies

## 5.8.18

### Patch Changes

- [#169746](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169746)
  [`5bfb485e85507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5bfb485e85507) -
  [ux] [ED-25925] After drag and drop to create a new layout or update an existing layout,
  placecursor at the end of last node in the newly created column
- Updated dependencies

## 5.8.17

### Patch Changes

- Updated dependencies

## 5.8.16

### Patch Changes

- Updated dependencies

## 5.8.15

### Patch Changes

- Updated dependencies

## 5.8.14

### Patch Changes

- Updated dependencies

## 5.8.13

### Patch Changes

- Updated dependencies

## 5.8.12

### Patch Changes

- Updated dependencies

## 5.8.11

### Patch Changes

- Updated dependencies

## 5.8.10

### Patch Changes

- Updated dependencies

## 5.8.9

### Patch Changes

- Updated dependencies

## 5.8.8

### Patch Changes

- Updated dependencies

## 5.8.7

### Patch Changes

- Updated dependencies

## 5.8.6

### Patch Changes

- Updated dependencies

## 5.8.5

### Patch Changes

- Updated dependencies

## 5.8.4

### Patch Changes

- Updated dependencies

## 5.8.3

### Patch Changes

- Updated dependencies

## 5.8.2

### Patch Changes

- Updated dependencies

## 5.8.1

### Patch Changes

- Updated dependencies

## 5.8.0

### Minor Changes

- [#167675](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167675)
  [`9c0185ccd82d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9c0185ccd82d3) -
  [ux] Adds inputMethod as an optional argument in changeColor plugin action and enables text
  coloroption in the Selection toolbar.

### Patch Changes

- Updated dependencies

## 5.7.13

### Patch Changes

- Updated dependencies

## 5.7.12

### Patch Changes

- Updated dependencies

## 5.7.11

### Patch Changes

- Updated dependencies

## 5.7.10

### Patch Changes

- Updated dependencies

## 5.7.9

### Patch Changes

- Updated dependencies

## 5.7.8

### Patch Changes

- Updated dependencies

## 5.7.7

### Patch Changes

- Updated dependencies

## 5.7.6

### Patch Changes

- Updated dependencies

## 5.7.5

### Patch Changes

- Updated dependencies

## 5.7.4

### Patch Changes

- Updated dependencies

## 5.7.3

### Patch Changes

- Updated dependencies

## 5.7.2

### Patch Changes

- Updated dependencies

## 5.7.1

### Patch Changes

- Updated dependencies

## 5.7.0

### Minor Changes

- [#168257](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168257)
  [`af1677146b18a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af1677146b18a) -
  Create new connectivity plugin which can be used to detect the current network status.

### Patch Changes

- Updated dependencies

## 5.6.72

### Patch Changes

- Updated dependencies

## 5.6.71

### Patch Changes

- Updated dependencies

## 5.6.70

### Patch Changes

- Updated dependencies

## 5.6.69

### Patch Changes

- Updated dependencies

## 5.6.68

### Patch Changes

- Updated dependencies

## 5.6.67

### Patch Changes

- Updated dependencies

## 5.6.66

### Patch Changes

- Updated dependencies

## 5.6.65

### Patch Changes

- Updated dependencies

## 5.6.64

### Patch Changes

- Updated dependencies

## 5.6.63

### Patch Changes

- Updated dependencies

## 5.6.62

### Patch Changes

- Updated dependencies

## 5.6.61

### Patch Changes

- Updated dependencies

## 5.6.60

### Patch Changes

- Updated dependencies

## 5.6.59

### Patch Changes

- Updated dependencies

## 5.6.58

### Patch Changes

- Updated dependencies

## 5.6.57

### Patch Changes

- Updated dependencies

## 5.6.56

### Patch Changes

- Updated dependencies

## 5.6.55

### Patch Changes

- Updated dependencies

## 5.6.54

### Patch Changes

- Updated dependencies

## 5.6.53

### Patch Changes

- Updated dependencies

## 5.6.52

### Patch Changes

- Updated dependencies

## 5.6.51

### Patch Changes

- Updated dependencies

## 5.6.50

### Patch Changes

- Updated dependencies

## 5.6.49

### Patch Changes

- Updated dependencies

## 5.6.48

### Patch Changes

- Updated dependencies

## 5.6.47

### Patch Changes

- Updated dependencies

## 5.6.46

### Patch Changes

- Updated dependencies

## 5.6.45

### Patch Changes

- Updated dependencies

## 5.6.44

### Patch Changes

- Updated dependencies

## 5.6.43

### Patch Changes

- Updated dependencies

## 5.6.42

### Patch Changes

- Updated dependencies

## 5.6.41

### Patch Changes

- Updated dependencies

## 5.6.40

### Patch Changes

- Updated dependencies

## 5.6.39

### Patch Changes

- Updated dependencies

## 5.6.38

### Patch Changes

- Updated dependencies

## 5.6.37

### Patch Changes

- Updated dependencies

## 5.6.36

### Patch Changes

- Updated dependencies

## 5.6.35

### Patch Changes

- Updated dependencies

## 5.6.34

### Patch Changes

- Updated dependencies

## 5.6.33

### Patch Changes

- Updated dependencies

## 5.6.32

### Patch Changes

- Updated dependencies

## 5.6.31

### Patch Changes

- Updated dependencies

## 5.6.30

### Patch Changes

- [#158691](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158691)
  [`70ef661bbbb4d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70ef661bbbb4d) -
  Update feature flag to gate
- Updated dependencies

## 5.6.29

### Patch Changes

- Updated dependencies

## 5.6.28

### Patch Changes

- [#159308](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159308)
  [`14ef6f05d711c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14ef6f05d711c) -
  [ED-24690] Replace LD FF with Statsig platform-editor-single-player-expand
- Updated dependencies

## 5.6.27

### Patch Changes

- Updated dependencies

## 5.6.26

### Patch Changes

- Updated dependencies

## 5.6.25

### Patch Changes

- Updated dependencies

## 5.6.24

### Patch Changes

- Updated dependencies

## 5.6.23

### Patch Changes

- Updated dependencies

## 5.6.22

### Patch Changes

- Updated dependencies

## 5.6.21

### Patch Changes

- Updated dependencies

## 5.6.20

### Patch Changes

- Updated dependencies

## 5.6.19

### Patch Changes

- Updated dependencies

## 5.6.18

### Patch Changes

- Updated dependencies

## 5.6.17

### Patch Changes

- Updated dependencies

## 5.6.16

### Patch Changes

- Updated dependencies

## 5.6.15

### Patch Changes

- [#157867](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157867)
  [`8398a1f0013fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8398a1f0013fc) -
  [ux] ED-25331-add-spotlight-to-inline-comment-button
- Updated dependencies

## 5.6.14

### Patch Changes

- Updated dependencies

## 5.6.13

### Patch Changes

- [#157477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157477)
  [`b62c7289b73f2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b62c7289b73f2) -
  ED-24722 Clean up platform.editor.media.inline-image.base-support FF
- Updated dependencies

## 5.6.12

### Patch Changes

- Updated dependencies

## 5.6.11

### Patch Changes

- Updated dependencies

## 5.6.10

### Patch Changes

- Updated dependencies

## 5.6.9

### Patch Changes

- Updated dependencies

## 5.6.8

### Patch Changes

- Updated dependencies

## 5.6.7

### Patch Changes

- Updated dependencies

## 5.6.6

### Patch Changes

- Updated dependencies

## 5.6.5

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- [#155693](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155693)
  [`172485595104b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/172485595104b) -
  [ED-24685] Removing feature flag that gated multi bodied extensions being available in the editor
- Updated dependencies

## 5.6.4

### Patch Changes

- Updated dependencies

## 5.6.3

### Patch Changes

- Updated dependencies

## 5.6.2

### Patch Changes

- Updated dependencies

## 5.6.1

### Patch Changes

- Updated dependencies

## 5.6.0

### Minor Changes

- [#154581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154581)
  [`27d560bd2b6b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/27d560bd2b6b6) -
  [ux] ED-25201 Create integration tests for media double click and new editor-plugin-selection type

### Patch Changes

- Updated dependencies

## 5.5.52

### Patch Changes

- Updated dependencies

## 5.5.51

### Patch Changes

- Updated dependencies

## 5.5.50

### Patch Changes

- [#153986](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153986)
  [`ce61c835c3b6a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce61c835c3b6a) -
  allow editorApi to be used to update state in collab plugin
- Updated dependencies

## 5.5.49

### Patch Changes

- Updated dependencies

## 5.5.48

### Patch Changes

- Updated dependencies

## 5.5.47

### Patch Changes

- [#153270](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153270)
  [`311428de27cbc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/311428de27cbc) -
  [ux] [ED-25068] Implement inline drop zone and drop target (edge case excluded) behind FG
- Updated dependencies

## 5.5.46

### Patch Changes

- Updated dependencies

## 5.5.45

### Patch Changes

- Updated dependencies

## 5.5.44

### Patch Changes

- Updated dependencies

## 5.5.43

### Patch Changes

- Updated dependencies

## 5.5.42

### Patch Changes

- Updated dependencies

## 5.5.41

### Patch Changes

- Updated dependencies

## 5.5.40

### Patch Changes

- Updated dependencies

## 5.5.39

### Patch Changes

- Updated dependencies

## 5.5.38

### Patch Changes

- Updated dependencies

## 5.5.37

### Patch Changes

- Updated dependencies

## 5.5.36

### Patch Changes

- Updated dependencies

## 5.5.35

### Patch Changes

- Updated dependencies

## 5.5.34

### Patch Changes

- Updated dependencies

## 5.5.33

### Patch Changes

- Updated dependencies

## 5.5.32

### Patch Changes

- Updated dependencies

## 5.5.31

### Patch Changes

- Updated dependencies

## 5.5.30

### Patch Changes

- Updated dependencies

## 5.5.29

### Patch Changes

- Updated dependencies

## 5.5.28

### Patch Changes

- Updated dependencies

## 5.5.27

### Patch Changes

- Updated dependencies

## 5.5.26

### Patch Changes

- Updated dependencies

## 5.5.25

### Patch Changes

- [#150384](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150384)
  [`704af5d7d4a1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/704af5d7d4a1a) -
  [EDF-1668](https://product-fabric.atlassian.net/browse/EDF-1668) - add external message API
  support into editor-plugin-engagement-platform
- Updated dependencies

## 5.5.24

### Patch Changes

- Updated dependencies

## 5.5.23

### Patch Changes

- Updated dependencies

## 5.5.22

### Patch Changes

- Updated dependencies

## 5.5.21

### Patch Changes

- Updated dependencies

## 5.5.20

### Patch Changes

- Updated dependencies

## 5.5.19

### Patch Changes

- Updated dependencies

## 5.5.18

### Patch Changes

- Updated dependencies

## 5.5.17

### Patch Changes

- Updated dependencies

## 5.5.16

### Patch Changes

- Updated dependencies

## 5.5.15

### Patch Changes

- Updated dependencies

## 5.5.14

### Patch Changes

- Updated dependencies

## 5.5.13

### Patch Changes

- Updated dependencies

## 5.5.12

### Patch Changes

- Updated dependencies

## 5.5.11

### Patch Changes

- Updated dependencies

## 5.5.10

### Patch Changes

- Updated dependencies

## 5.5.9

### Patch Changes

- Updated dependencies

## 5.5.8

### Patch Changes

- Updated dependencies

## 5.5.7

### Patch Changes

- Updated dependencies

## 5.5.6

### Patch Changes

- Updated dependencies

## 5.5.5

### Patch Changes

- Updated dependencies

## 5.5.4

### Patch Changes

- Updated dependencies

## 5.5.3

### Patch Changes

- Updated dependencies

## 5.5.2

### Patch Changes

- Updated dependencies

## 5.5.1

### Patch Changes

- [#146417](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146417)
  [`4302239b19be5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4302239b19be5) -
  Migrate table useSharedStateHook FF from LD to Statsig experiment.
- Updated dependencies

## 5.5.0

### Minor Changes

- [#146446](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146446)
  [`725ff855c13b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/725ff855c13b6) -
  ED-24965 Adds new command to update hasEditPermission from outside plugin

### Patch Changes

- Updated dependencies

## 5.4.2

### Patch Changes

- Updated dependencies

## 5.4.1

### Patch Changes

- Updated dependencies

## 5.4.0

### Minor Changes

- [#146025](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146025)
  [`03eae90c614d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/03eae90c614d1) -
  Remove platform.editor.live-view.disable-editing-in-view-mode_fi1rx feature flag

### Patch Changes

- Updated dependencies

## 5.3.27

### Patch Changes

- [#145765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145765)
  [`eded181672815`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eded181672815) -
  [ED-23481] Clean up `platform.editor.mentions-in-editor-popup-on-click`
- Updated dependencies

## 5.3.26

### Patch Changes

- Updated dependencies

## 5.3.25

### Patch Changes

- Updated dependencies

## 5.3.24

### Patch Changes

- Updated dependencies

## 5.3.23

### Patch Changes

- Updated dependencies

## 5.3.22

### Patch Changes

- Updated dependencies

## 5.3.21

### Patch Changes

- Updated dependencies

## 5.3.20

### Patch Changes

- Updated dependencies

## 5.3.19

### Patch Changes

- Updated dependencies

## 5.3.18

### Patch Changes

- Updated dependencies

## 5.3.17

### Patch Changes

- Updated dependencies

## 5.3.16

### Patch Changes

- Updated dependencies

## 5.3.15

### Patch Changes

- Updated dependencies

## 5.3.14

### Patch Changes

- Updated dependencies

## 5.3.13

### Patch Changes

- Updated dependencies

## 5.3.12

### Patch Changes

- Updated dependencies

## 5.3.11

### Patch Changes

- Updated dependencies

## 5.3.10

### Patch Changes

- Updated dependencies

## 5.3.9

### Patch Changes

- Updated dependencies

## 5.3.8

### Patch Changes

- Updated dependencies

## 5.3.7

### Patch Changes

- Updated dependencies

## 5.3.6

### Patch Changes

- Updated dependencies

## 5.3.5

### Patch Changes

- Updated dependencies

## 5.3.4

### Patch Changes

- Updated dependencies

## 5.3.3

### Patch Changes

- Updated dependencies

## 5.3.2

### Patch Changes

- Updated dependencies

## 5.3.1

### Patch Changes

- [#141728](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141728)
  [`4de004a0f879d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4de004a0f879d) -
  [ux] EDF-1388: Cleanup platform.editor.ordered-list-auto-join-improvements_mrlv5 and paths
- Updated dependencies

## 5.3.0

### Minor Changes

- [#142155](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142155)
  [`9749eb9ba2987`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9749eb9ba2987) -
  Remove platform.editor.table.use-increased-scaling-percent feature flag

### Patch Changes

- Updated dependencies

## 5.2.5

### Patch Changes

- Updated dependencies

## 5.2.4

### Patch Changes

- Updated dependencies

## 5.2.3

### Patch Changes

- Updated dependencies

## 5.2.2

### Patch Changes

- Updated dependencies

## 5.2.1

### Patch Changes

- Updated dependencies

## 5.2.0

### Minor Changes

- [#141343](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141343)
  [`3893ae8e037fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3893ae8e037fb) -
  Rearranging plugins to meet folder structure linting guidelines.

### Patch Changes

- Updated dependencies

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [#140949](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140949)
  [`f0496e4dd21b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f0496e4dd21b2) -
  Make Panel Plugin use Emoji component from editor-plugin-emoji

### Patch Changes

- Updated dependencies

## 5.0.0

### Major Changes

- [#140703](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140703)
  [`a0d838419dd0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a0d838419dd0d) -
  Refactor decoration and plugin state in editor-plugin-block-controls for reliable collab drag and
  drop. DecorationState has been removed from the plugin state. This is now handled internally.

### Patch Changes

- Updated dependencies

## 4.5.4

### Patch Changes

- Updated dependencies

## 4.5.3

### Patch Changes

- Updated dependencies

## 4.5.2

### Patch Changes

- Updated dependencies

## 4.5.1

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [#139831](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139831)
  [`181c907365d7d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/181c907365d7d) -
  Pass autoformat provider via preset

### Patch Changes

- Updated dependencies

## 4.4.16

### Patch Changes

- Updated dependencies

## 4.4.15

### Patch Changes

- Updated dependencies

## 4.4.14

### Patch Changes

- Updated dependencies

## 4.4.13

### Patch Changes

- Updated dependencies

## 4.4.12

### Patch Changes

- Updated dependencies

## 4.4.11

### Patch Changes

- Updated dependencies

## 4.4.10

### Patch Changes

- Updated dependencies

## 4.4.9

### Patch Changes

- [#139034](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139034)
  [`517cdc0f7ea1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/517cdc0f7ea1a) -
  Cleaned up feature gate
- Updated dependencies

## 4.4.8

### Patch Changes

- Updated dependencies

## 4.4.7

### Patch Changes

- Updated dependencies

## 4.4.6

### Patch Changes

- Updated dependencies

## 4.4.5

### Patch Changes

- Updated dependencies

## 4.4.4

### Patch Changes

- [`1269ffa635367`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1269ffa635367) -
  Cleanup FF platform_editor_get_card_provider_from_config
- Updated dependencies

## 4.4.3

### Patch Changes

- Updated dependencies

## 4.4.2

### Patch Changes

- Updated dependencies

## 4.4.1

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [#137614](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137614)
  [`f7efc61f35951`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f7efc61f35951) -
  Add export for plugin type from paste options toolbar. Slightly re-arrange plugins to meet linting
  rule.

### Patch Changes

- Updated dependencies

## 4.3.20

### Patch Changes

- Updated dependencies

## 4.3.19

### Patch Changes

- Updated dependencies

## 4.3.18

### Patch Changes

- Updated dependencies

## 4.3.17

### Patch Changes

- Updated dependencies

## 4.3.16

### Patch Changes

- Updated dependencies

## 4.3.15

### Patch Changes

- Updated dependencies

## 4.3.14

### Patch Changes

- Updated dependencies

## 4.3.13

### Patch Changes

- Updated dependencies

## 4.3.12

### Patch Changes

- Updated dependencies

## 4.3.11

### Patch Changes

- Updated dependencies

## 4.3.10

### Patch Changes

- Updated dependencies

## 4.3.9

### Patch Changes

- Updated dependencies

## 4.3.8

### Patch Changes

- [#136078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136078)
  [`09414d7233497`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09414d7233497) -
  ED-24507 Switch nested dnd FG to experiment and include padding changes"
- Updated dependencies

## 4.3.7

### Patch Changes

- Updated dependencies

## 4.3.6

### Patch Changes

- Updated dependencies

## 4.3.5

### Patch Changes

- Updated dependencies

## 4.3.4

### Patch Changes

- Updated dependencies

## 4.3.3

### Patch Changes

- Updated dependencies

## 4.3.2

### Patch Changes

- Updated dependencies

## 4.3.1

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [#134801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134801)
  [`fa66e8fd00f73`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fa66e8fd00f73) -
  [ED-24636] Introducing the new batch attribute updates editor plugin

### Patch Changes

- Updated dependencies

## 4.2.13

### Patch Changes

- Updated dependencies

## 4.2.12

### Patch Changes

- Updated dependencies

## 4.2.11

### Patch Changes

- Updated dependencies

## 4.2.10

### Patch Changes

- Updated dependencies

## 4.2.9

### Patch Changes

- Updated dependencies

## 4.2.8

### Patch Changes

- Updated dependencies

## 4.2.7

### Patch Changes

- Updated dependencies

## 4.2.6

### Patch Changes

- Updated dependencies

## 4.2.5

### Patch Changes

- Updated dependencies

## 4.2.4

### Patch Changes

- Updated dependencies

## 4.2.3

### Patch Changes

- Updated dependencies

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [#133191](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133191)
  [`78a1927084934`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/78a1927084934) -
  [ux] Remove icon migration feature gate and migrate new icons on primary toolbar

### Patch Changes

- Updated dependencies

## 4.1.9

### Patch Changes

- Updated dependencies

## 4.1.8

### Patch Changes

- Updated dependencies

## 4.1.7

### Patch Changes

- Updated dependencies

## 4.1.6

### Patch Changes

- Updated dependencies

## 4.1.5

### Patch Changes

- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- Updated dependencies

## 4.1.2

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [#130825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130825)
  [`d8a00de5637ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8a00de5637ff) -
  ENGHEALTH-9890: Bumps React peer dependency for Lego editor plugins

### Patch Changes

- Updated dependencies

## 4.0.6

### Patch Changes

- Updated dependencies

## 4.0.5

### Patch Changes

- Updated dependencies

## 4.0.4

### Patch Changes

- Updated dependencies

## 4.0.3

### Patch Changes

- Updated dependencies

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- Updated dependencies

## 4.0.0

### Major Changes

- [#129869](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129869)
  [`48b31a6b8fb5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48b31a6b8fb5a) -
  [ux] [ED-24566] Integrated Media URL UI into the Insert Media Popup [ED-24589] Removed export of
  UI component from `editor-plugin-media-insert`

### Patch Changes

- Updated dependencies

## 3.6.30

### Patch Changes

- Updated dependencies

## 3.6.29

### Patch Changes

- [#129252](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129252)
  [`d4ea158a91fde`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d4ea158a91fde) -
  Cleaned up FF platform.editor.allow-action-in-list
- Updated dependencies

## 3.6.28

### Patch Changes

- Updated dependencies

## 3.6.27

### Patch Changes

- Updated dependencies

## 3.6.26

### Patch Changes

- [`46b889c01d03e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46b889c01d03e) -
  [ux] Clean up Reaact 18 Feature Flags
- Updated dependencies

## 3.6.25

### Patch Changes

- [#129365](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129365)
  [`0cb229e53ad8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0cb229e53ad8f) -
  [ED-24249] **@atlaskit/editor-common**: Added enums and event definitions for
  editor-plugin-media-insert popup dialog **@atlaskit/editor-plugins**: Export
  MediaInsertPluginState from editor-media-insert-plugin
- Updated dependencies

## 3.6.24

### Patch Changes

- [#129049](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129049)
  [`6b1533d389c9d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b1533d389c9d) -
  [ux] ED-24511 - Convert code block line numbers inline decorations to widget decorations. The line
  number gutter on editor code blocks should now reflect the number of lines of code, including when
  the code block has word wrap enabled. Minor for editor-common as new analytics attribute added.
- Updated dependencies

## 3.6.23

### Patch Changes

- Updated dependencies

## 3.6.22

### Patch Changes

- Updated dependencies

## 3.6.21

### Patch Changes

- Updated dependencies

## 3.6.20

### Patch Changes

- Updated dependencies

## 3.6.19

### Patch Changes

- Updated dependencies

## 3.6.18

### Patch Changes

- [#128527](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128527)
  [`e9e003a733b63`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e9e003a733b63) -
  Add media upload from URL and associated i18n, analytics and test packages
- Updated dependencies

## 3.6.17

### Patch Changes

- Updated dependencies

## 3.6.16

### Patch Changes

- Updated dependencies

## 3.6.15

### Patch Changes

- Updated dependencies

## 3.6.14

### Patch Changes

- Updated dependencies

## 3.6.13

### Patch Changes

- Updated dependencies

## 3.6.12

### Patch Changes

- Updated dependencies

## 3.6.11

### Patch Changes

- [#127369](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127369)
  [`95ff22b16d347`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/95ff22b16d347) -
  ED-24374 Add wrapping tests and export decorator utils for code block
- Updated dependencies

## 3.6.10

### Patch Changes

- [#127275](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127275)
  [`45778c5f2adf8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45778c5f2adf8) -
  ED-24384 Clean up remove wrap feature flag
- Updated dependencies

## 3.6.9

### Patch Changes

- [#126929](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126929)
  [`ba2a4b1af84db`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba2a4b1af84db) -
  Clean up FFs
- Updated dependencies

## 3.6.8

### Patch Changes

- Updated dependencies

## 3.6.7

### Patch Changes

- Updated dependencies

## 3.6.6

### Patch Changes

- Updated dependencies

## 3.6.5

### Patch Changes

- Updated dependencies

## 3.6.4

### Patch Changes

- Updated dependencies

## 3.6.3

### Patch Changes

- Updated dependencies

## 3.6.2

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- Updated dependencies

## 3.6.0

### Minor Changes

- [#125851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125851)
  [`61da51db4b7e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61da51db4b7e5) -
  [ED-24247] Added editor-plugin-media-insert to editor-plugins

### Patch Changes

- Updated dependencies

## 3.5.13

### Patch Changes

- Updated dependencies

## 3.5.12

### Patch Changes

- Updated dependencies

## 3.5.11

### Patch Changes

- Updated dependencies

## 3.5.10

### Patch Changes

- Updated dependencies

## 3.5.9

### Patch Changes

- Updated dependencies

## 3.5.8

### Patch Changes

- [#125367](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125367)
  [`40695df29bb9a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40695df29bb9a) -
  Removed FF cd platform.editor.change-navigation-for-atom-nodes
- Updated dependencies

## 3.5.7

### Patch Changes

- Updated dependencies

## 3.5.6

### Patch Changes

- Updated dependencies

## 3.5.5

### Patch Changes

- Updated dependencies

## 3.5.4

### Patch Changes

- [#123594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123594)
  [`ea6c9a5361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ea6c9a5361f96) -
  Add FG to editor examples
- Updated dependencies

## 3.5.3

### Patch Changes

- [#112464](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112464)
  [`e26f188519478`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e26f188519478) -
  Remove feature flag that is fully rolled out
- Updated dependencies

## 3.5.2

### Patch Changes

- [#124517](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124517)
  [`d7e6d3d76a05d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d7e6d3d76a05d) -
  Removed FF platform.editor.handle-paste-for-action-in-panel
- Updated dependencies

## 3.5.1

### Patch Changes

- [#124134](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124134)
  [`66625e5ffed2f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/66625e5ffed2f) -
  Removed FF platform.editor.allow-custom-cut-for-panel
- [#124231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124231)
  [`48ae65e0f36e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48ae65e0f36e8) -
  Removed FF platform.editor.transform-slice-for-nested-expand
- [#124134](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124134)
  [`60d66d9621cca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/60d66d9621cca) -
  Removed FF platform.editor.allow-list-in-blockquote
- Updated dependencies

## 3.5.0

### Minor Changes

- [#124190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124190)
  [`9ab9c4ca2b9df`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ab9c4ca2b9df) -
  Clean-up platform.editor.refactor-highlight-toolbar_mo0pj feature flag

### Patch Changes

- [#123552](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123552)
  [`ee13728534201`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee13728534201) -
  Update feature gate for editor-core editor-plugins
- Updated dependencies

## 3.4.35

### Patch Changes

- Updated dependencies

## 3.4.34

### Patch Changes

- Updated dependencies

## 3.4.33

### Patch Changes

- Updated dependencies

## 3.4.32

### Patch Changes

- Updated dependencies

## 3.4.31

### Patch Changes

- Updated dependencies

## 3.4.30

### Patch Changes

- Updated dependencies

## 3.4.29

### Patch Changes

- [#122514](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122514)
  [`91276c81ef8a8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/91276c81ef8a8) -
  [ED-24019] This change is cleaning up the feature flag
  'platform.editor.a11y-help-dialog-shortcut-keys-position_aghfg' which was introduced for new
  keyboard shortcuts for inserting columns and rows to a table.
- Updated dependencies

## 3.4.28

### Patch Changes

- Updated dependencies

## 3.4.27

### Patch Changes

- Updated dependencies

## 3.4.26

### Patch Changes

- Updated dependencies

## 3.4.25

### Patch Changes

- [#122243](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122243)
  [`b1d7c5ade9b3a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b1d7c5ade9b3a) -
  [ux] EDF-91 Removed platform.editor.enable-selection-toolbar_ucdwd feature flag and enabled
  bydefault.
- Updated dependencies

## 3.4.24

### Patch Changes

- Updated dependencies

## 3.4.23

### Patch Changes

- Updated dependencies

## 3.4.22

### Patch Changes

- Updated dependencies

## 3.4.21

### Patch Changes

- Updated dependencies

## 3.4.20

### Patch Changes

- [#121483](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121483)
  [`b73c87fcb17dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b73c87fcb17dd) -
  [ED-22946] Cleanup feature flag extractListFromParagraphV2
- Updated dependencies

## 3.4.19

### Patch Changes

- Updated dependencies

## 3.4.18

### Patch Changes

- Updated dependencies

## 3.4.17

### Patch Changes

- Updated dependencies

## 3.4.16

### Patch Changes

- Updated dependencies

## 3.4.15

### Patch Changes

- [#119419](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119419)
  [`a8b716b766200`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a8b716b766200) -
  [ux] Add HandleOptions to editor-plugin-block-controls types
- Updated dependencies

## 3.4.14

### Patch Changes

- [#119412](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119412)
  [`a714be7c47d68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a714be7c47d68) -
  [ux] [ED-23047] Remove FF platform.editor.text-alignment-keyboard-shortcuts and make feature
  flagged functionality default
- Updated dependencies

## 3.4.13

### Patch Changes

- Updated dependencies

## 3.4.12

### Patch Changes

- Updated dependencies

## 3.4.11

### Patch Changes

- Updated dependencies

## 3.4.10

### Patch Changes

- Updated dependencies

## 3.4.9

### Patch Changes

- Updated dependencies

## 3.4.8

### Patch Changes

- Updated dependencies

## 3.4.7

### Patch Changes

- Updated dependencies

## 3.4.6

### Patch Changes

- Updated dependencies

## 3.4.5

### Patch Changes

- Updated dependencies

## 3.4.4

### Patch Changes

- Updated dependencies

## 3.4.3

### Patch Changes

- [#113218](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113218)
  [`d1b428ec29d68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d1b428ec29d68) -
  [ED-23765] migrate inline node commenting feature flags to statsig feature gate
- Updated dependencies

## 3.4.2

### Patch Changes

- [#117916](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117916)
  [`49fc126d779b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49fc126d779b0) -
  ECA11Y-111: A11y table resizing feature flag removal
- Updated dependencies

## 3.4.1

### Patch Changes

- [`7c716627bd4f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7c716627bd4f4) -
  Table Drag move column/row logic FF cleanup
- Updated dependencies

## 3.4.0

### Minor Changes

- [#117489](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117489)
  [`6a9147dd7b5bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a9147dd7b5bf) -
  NO-ISSUE Added context menu editor plugin to capture right-click customer behaviour in analytics

### Patch Changes

- Updated dependencies

## 3.3.42

### Patch Changes

- [#116612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116612)
  [`51b4df656c8d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/51b4df656c8d0) -
  Floating toolbar radiogroup markup, feature flag removal
- Updated dependencies

## 3.3.41

### Patch Changes

- Updated dependencies

## 3.3.40

### Patch Changes

- Updated dependencies

## 3.3.39

### Patch Changes

- Updated dependencies

## 3.3.38

### Patch Changes

- [#116846](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116846)
  [`b9c3dabe8ea72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9c3dabe8ea72) -
  ECA11Y-66: Make video controls accessible for keyboard users, feature flag removal
- Updated dependencies

## 3.3.37

### Patch Changes

- Updated dependencies

## 3.3.36

### Patch Changes

- Updated dependencies

## 3.3.35

### Patch Changes

- Updated dependencies

## 3.3.34

### Patch Changes

- Updated dependencies

## 3.3.33

### Patch Changes

- Updated dependencies

## 3.3.32

### Patch Changes

- Updated dependencies

## 3.3.31

### Patch Changes

- Updated dependencies

## 3.3.30

### Patch Changes

- Updated dependencies

## 3.3.29

### Patch Changes

- Updated dependencies

## 3.3.28

### Patch Changes

- [#116281](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116281)
  [`62fb11ef85308`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62fb11ef85308) -
  Cleanup table LD FF insert-last-column-btn-stays-in-place
- Updated dependencies

## 3.3.27

### Patch Changes

- Updated dependencies

## 3.3.26

### Patch Changes

- Updated dependencies

## 3.3.25

### Patch Changes

- Updated dependencies

## 3.3.24

### Patch Changes

- Updated dependencies

## 3.3.23

### Patch Changes

- Updated dependencies

## 3.3.22

### Patch Changes

- Updated dependencies

## 3.3.21

### Patch Changes

- Updated dependencies

## 3.3.20

### Patch Changes

- Updated dependencies

## 3.3.19

### Patch Changes

- [#115817](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115817)
  [`d647eedc6ddd4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d647eedc6ddd4) -
  [ux] [ED-23275] Feature flag cleanup for allow-extended-panel
- Updated dependencies

## 3.3.18

### Patch Changes

- Updated dependencies

## 3.3.17

### Patch Changes

- Updated dependencies

## 3.3.16

### Patch Changes

- Updated dependencies

## 3.3.15

### Patch Changes

- Updated dependencies

## 3.3.14

### Patch Changes

- [#113338](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113338)
  [`6b5439f51eab4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b5439f51eab4) -
  ECA11Y-5 remove FF from codebase
- Updated dependencies

## 3.3.13

### Patch Changes

- Updated dependencies

## 3.3.12

### Patch Changes

- Updated dependencies

## 3.3.11

### Patch Changes

- Updated dependencies

## 3.3.10

### Patch Changes

- Updated dependencies

## 3.3.9

### Patch Changes

- Updated dependencies

## 3.3.8

### Patch Changes

- Updated dependencies

## 3.3.7

### Patch Changes

- Updated dependencies

## 3.3.6

### Patch Changes

- Updated dependencies

## 3.3.5

### Patch Changes

- Updated dependencies

## 3.3.4

### Patch Changes

- [#105724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105724)
  [`d31b1d6bce097`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d31b1d6bce097) -
  [ux] [ED-23466] Don't show view-mode telepointers to other live-mode users
- Updated dependencies

## 3.3.3

### Patch Changes

- Updated dependencies

## 3.3.2

### Patch Changes

- Updated dependencies

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [#108237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108237)
  [`ea7dd8ebb249e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ea7dd8ebb249e) -
  Split out side-effects from viewmode plugin to seperate plugin to reduce cyclical dependency risk

  # WHAT
  - Remove `createFilterStepsPlugin` from the editorViewMode Plugin and is implemented in
    editorViewModeEffects instead.
  - Remove `appendTransaction` from the editorViewMode plugin and add as a new PMPlugin in
    editorViewModeEffects
  - `applyViewModeStepAt` is moved to editorViewModeEffects. This is currently only used in
    Annotation plugin which now consumes the new plugin instead and has a minor bump.

  # WHY

  ViewMode information is needed for upstream work in the CollabEdit plugin (see ED-23466).
  Currently the viewMode plugin already depends on CollabEdit and as such implementing new work
  causes a cylical dependency problem. ViewMode is likely to be required in an increasing number of
  plugins and ideally should be as pure as possible with no dependencies. A larger rethink of how
  these plugins fit together may be required but that is outside the scope of this change.

  # HOW

  All incompatibilities should be addressed within this changeset, however for the sake of
  completeness:
  - `editor-plugin-editor-viewmode-effects` must be added to any preset that relies on the viewmode
    filter steps plugin for viewmode annotations. Currently this seems to only be the confluence
    editor itself.
  - `applyViewModeStepAt` should now be called from the `editorViewModeEffects` plugin. This will
    need to be added to your plugin types independently (all uses covered by this change)

### Patch Changes

- [#112947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112947)
  [`ec865ff1780db`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ec865ff1780db) -
  [ux] [ED-23760] Refactor Editor Highlight toolbar button to facilitate reuse and add a (currently
  unused) Floating toolbar button
- Updated dependencies

## 3.2.15

### Patch Changes

- Updated dependencies

## 3.2.14

### Patch Changes

- Updated dependencies

## 3.2.13

### Patch Changes

- Updated dependencies

## 3.2.12

### Patch Changes

- Updated dependencies

## 3.2.11

### Patch Changes

- Updated dependencies

## 3.2.10

### Patch Changes

- Updated dependencies

## 3.2.9

### Patch Changes

- Updated dependencies

## 3.2.8

### Patch Changes

- Updated dependencies

## 3.2.7

### Patch Changes

- Updated dependencies

## 3.2.6

### Patch Changes

- Updated dependencies

## 3.2.5

### Patch Changes

- Updated dependencies

## 3.2.4

### Patch Changes

- Updated dependencies

## 3.2.3

### Patch Changes

- Updated dependencies

## 3.2.2

### Patch Changes

- [#111381](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111381)
  [`5ec7ab3d39035`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ec7ab3d39035) -
  Replace the LD flag controlling new column resizing experience with statsig experiment
- Updated dependencies

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#106001](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106001)
  [`2a3e33b1e7727`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2a3e33b1e7727) -
  [ux] ECA11Y-75: Remove feature flag and fix tests
- [#108272](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108272)
  [`a2eeda76039fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a2eeda76039fd) -
  [EDF-465] Move convertExtensionType action to extensions plugin to decouple the ai plugin with the
  extensions plug

### Patch Changes

- [#109353](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109353)
  [`d932e2d76d8fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d932e2d76d8fc) -
  Removed FF for Media resize
- Updated dependencies

## 3.1.5

### Patch Changes

- Updated dependencies

## 3.1.4

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- [#109812](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109812)
  [`b066a2c5e63b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b066a2c5e63b2) -
  ED-23599: Move sort column to top of drag menu when FF is on
- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#110262](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110262)
  [`5a9ede4b76193`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5a9ede4b76193) -
  Added paragraph and heading NodeSpecs flag back

### Patch Changes

- Updated dependencies

## 3.0.6

### Patch Changes

- [#109033](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109033)
  [`046555d9a96ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/046555d9a96ea) -
  Removes LD flag for Preserve Table Widths part two feature.
- Updated dependencies

## 3.0.5

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- Updated dependencies

## 3.0.2

### Patch Changes

- [#108371](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108371)
  [`330fc4264d946`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/330fc4264d946) -
  changed update-editor-plugins script to use tabs instead of spaces
- Updated dependencies

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#106543](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106543)
  [`2141b277161c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2141b277161c) -
  Removed `PrependToolbarButtons` and `AddToolbarItems` types.

### Patch Changes

- [#105253](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105253)
  [`a5f3cd26fbd6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5f3cd26fbd6) -
  Clean up platform.editor.enable-localid-for-paragraph-in-stage-0_cby7g FF
- Updated dependencies

## 2.7.21

### Patch Changes

- Updated dependencies

## 2.7.20

### Patch Changes

- [#107335](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107335)
  [`d5457c8afe5f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d5457c8afe5f) -
  Cleaned up FF platform.editor.media.autoselect-inserted-image_oumto
- Updated dependencies

## 2.7.19

### Patch Changes

- Updated dependencies

## 2.7.18

### Patch Changes

- Updated dependencies

## 2.7.17

### Patch Changes

- Updated dependencies

## 2.7.16

### Patch Changes

- Updated dependencies

## 2.7.15

### Patch Changes

- Updated dependencies

## 2.7.14

### Patch Changes

- Updated dependencies

## 2.7.13

### Patch Changes

- Updated dependencies

## 2.7.12

### Patch Changes

- [#103640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103640)
  [`b20a3549580b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b20a3549580b) -
  export type from block controls plugin
- Updated dependencies

## 2.7.11

### Patch Changes

- Updated dependencies

## 2.7.10

### Patch Changes

- Updated dependencies

## 2.7.9

### Patch Changes

- Updated dependencies

## 2.7.8

### Patch Changes

- Updated dependencies

## 2.7.7

### Patch Changes

- Updated dependencies

## 2.7.6

### Patch Changes

- Updated dependencies

## 2.7.5

### Patch Changes

- Updated dependencies

## 2.7.4

### Patch Changes

- Updated dependencies

## 2.7.3

### Patch Changes

- Updated dependencies

## 2.7.2

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#101406](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101406)
  [`6daffd65aec4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6daffd65aec4) -
  [ED-23298] Extract primary toolbar components to editor plugin to allow for custom ordering

### Patch Changes

- Updated dependencies

## 2.6.15

### Patch Changes

- Updated dependencies

## 2.6.14

### Patch Changes

- Updated dependencies

## 2.6.13

### Patch Changes

- Updated dependencies

## 2.6.12

### Patch Changes

- Updated dependencies

## 2.6.11

### Patch Changes

- Updated dependencies

## 2.6.10

### Patch Changes

- [#102667](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102667)
  [`ab69107b7352`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab69107b7352) -
  Force placeholder drag handle to be positioned in first column to avoid overflow
- Updated dependencies

## 2.6.9

### Patch Changes

- Updated dependencies

## 2.6.8

### Patch Changes

- [#102243](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102243)
  [`cfc95dac3d82`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cfc95dac3d82) -
  Use new paragraph and heading NodeSpecs
- Updated dependencies

## 2.6.7

### Patch Changes

- Updated dependencies

## 2.6.6

### Patch Changes

- Updated dependencies

## 2.6.5

### Patch Changes

- Updated dependencies

## 2.6.4

### Patch Changes

- Updated dependencies

## 2.6.3

### Patch Changes

- Updated dependencies

## 2.6.2

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#98528](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98528)
  [`12181f0bfaed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12181f0bfaed) -
  EDM-9252 Removal of platform.linking-platform.smart-card.inline-switcher

### Patch Changes

- Updated dependencies

## 2.5.46

### Patch Changes

- Updated dependencies

## 2.5.45

### Patch Changes

- Updated dependencies

## 2.5.44

### Patch Changes

- Updated dependencies

## 2.5.43

### Patch Changes

- Updated dependencies

## 2.5.42

### Patch Changes

- Updated dependencies

## 2.5.41

### Patch Changes

- Updated dependencies

## 2.5.40

### Patch Changes

- Updated dependencies

## 2.5.39

### Patch Changes

- Updated dependencies

## 2.5.38

### Patch Changes

- Updated dependencies

## 2.5.37

### Patch Changes

- Updated dependencies

## 2.5.36

### Patch Changes

- Updated dependencies

## 2.5.35

### Patch Changes

- Updated dependencies

## 2.5.34

### Patch Changes

- Updated dependencies

## 2.5.33

### Patch Changes

- Updated dependencies

## 2.5.32

### Patch Changes

- Updated dependencies

## 2.5.31

### Patch Changes

- Updated dependencies

## 2.5.30

### Patch Changes

- Updated dependencies

## 2.5.29

### Patch Changes

- Updated dependencies

## 2.5.28

### Patch Changes

- Updated dependencies

## 2.5.27

### Patch Changes

- Updated dependencies

## 2.5.26

### Patch Changes

- Updated dependencies

## 2.5.25

### Patch Changes

- Updated dependencies

## 2.5.24

### Patch Changes

- Updated dependencies

## 2.5.23

### Patch Changes

- Updated dependencies

## 2.5.22

### Patch Changes

- [#97116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97116)
  [`7f699439f92f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f699439f92f) -
  [ED-22282] Clean up `allow-extended-nested-expand` feature flag.
- Updated dependencies

## 2.5.21

### Patch Changes

- Updated dependencies

## 2.5.20

### Patch Changes

- Updated dependencies

## 2.5.19

### Patch Changes

- Updated dependencies

## 2.5.18

### Patch Changes

- Updated dependencies

## 2.5.17

### Patch Changes

- Updated dependencies

## 2.5.16

### Patch Changes

- Updated dependencies

## 2.5.15

### Patch Changes

- Updated dependencies

## 2.5.14

### Patch Changes

- [#94875](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94875)
  [`df9008092ea1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/df9008092ea1) -
  remove ff for color picker position fix in table
- Updated dependencies

## 2.5.13

### Patch Changes

- [#96138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96138)
  [`6c157cfaf29f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c157cfaf29f) -
  [ED-19863] Clean-up the paste options toolbar
- Updated dependencies

## 2.5.12

### Patch Changes

- Updated dependencies

## 2.5.11

### Patch Changes

- Updated dependencies

## 2.5.10

### Patch Changes

- Updated dependencies

## 2.5.9

### Patch Changes

- Updated dependencies

## 2.5.8

### Patch Changes

- Updated dependencies

## 2.5.7

### Patch Changes

- Updated dependencies

## 2.5.6

### Patch Changes

- Updated dependencies

## 2.5.5

### Patch Changes

- Updated dependencies

## 2.5.4

### Patch Changes

- Updated dependencies

## 2.5.3

### Patch Changes

- Updated dependencies

## 2.5.2

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- Updated dependencies

## 2.5.0

### Minor Changes

- [#85498](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85498)
  [`d6cb8e743a43`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6cb8e743a43) -
  [ux] [ECA11Y-17] Added exported types to editor-plugin-accessibility-utils

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#93944](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93944)
  [`08276e1c28d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/08276e1c28d8) -
  [ED-23106] Create the editor highlight plugin packages

### Patch Changes

- Updated dependencies

## 2.3.12

### Patch Changes

- Updated dependencies

## 2.3.11

### Patch Changes

- Updated dependencies

## 2.3.10

### Patch Changes

- Updated dependencies

## 2.3.9

### Patch Changes

- Updated dependencies

## 2.3.8

### Patch Changes

- Updated dependencies

## 2.3.7

### Patch Changes

- [#90659](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90659)
  [`fc633861cff4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc633861cff4) -
  [ux] Adds lock button on table floating toolbar
- Updated dependencies

## 2.3.6

### Patch Changes

- Updated dependencies

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- Updated dependencies

## 2.3.3

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#91350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91350)
  [`f27c4b41ebed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f27c4b41ebed) -
  Adds new Editor Block Controls plugin

### Patch Changes

- Updated dependencies

## 2.2.5

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- Updated dependencies

## 2.2.3

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#89840](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89840)
  [`9f256dde75e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f256dde75e9) -
  [ux] Implement onClickCallback plugin option to editor-plugin-card, allowing a callback to be
  executed when a smartlink is clicked, used by CCFE for live view to open smartlinks on-click

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#89386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89386)
  [`567378286049`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/567378286049) -
  Adds `addToolbarItems` action to hyperlink toolbar plugin in order to support adding addition
  toolbar items to the end of the floating toolbar for blue links. Requires
  platform.editor.card.inject-settings-button platform feature flag for usage.
- [#89386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89386)
  [`91d0fdc31828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/91d0fdc31828) -
  Updates card plugin to leverage hyperlink plugins addToolbarItems action in order to inject link
  preferences button into the hyperlink floating toolbar. Also adds support to configure the link
  via card plugin options (smart links). Requires platform feature flag
  `platform.editor.card.inject-settings-button`.

  Example usage:

  ```tsx
  <Editor linking={{ smartLinks: { userPreferencesLink: 'https://example.com' } }} {...restProps} />
  ```

### Patch Changes

- Updated dependencies

## 2.0.24

### Patch Changes

- Updated dependencies

## 2.0.23

### Patch Changes

- Updated dependencies

## 2.0.22

### Patch Changes

- Updated dependencies

## 2.0.21

### Patch Changes

- Updated dependencies

## 2.0.20

### Patch Changes

- [#86368](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86368)
  [`ecf368bbb0d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ecf368bbb0d4) -
  Remove table layout model and fix tests
- Updated dependencies

## 2.0.19

### Patch Changes

- [#88000](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88000)
  [`55aa8a23a899`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/55aa8a23a899) -
  FF cleanup platform.editor.show-embed-card-frame-renderer
- Updated dependencies

## 2.0.18

### Patch Changes

- Updated dependencies

## 2.0.17

### Patch Changes

- Updated dependencies

## 2.0.16

### Patch Changes

- [#87898](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87898)
  [`6d4009f72e36`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d4009f72e36) -
  [ux] [ED-22591] Fix pasting logic for lines with number and dot (but is not a list item) to retain
  formatting and correct list conversion.
- Updated dependencies

## 2.0.15

### Patch Changes

- Updated dependencies

## 2.0.14

### Patch Changes

- Updated dependencies

## 2.0.13

### Patch Changes

- Updated dependencies

## 2.0.12

### Patch Changes

- Updated dependencies

## 2.0.11

### Patch Changes

- Updated dependencies

## 2.0.10

### Patch Changes

- [#87870](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87870)
  [`8c18fa8f6b41`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8c18fa8f6b41) -
  [ED-22839] Add 'platform.editor.single-player-expand' to package.json as readOnly to be used in
  atlaskit examples.
- Updated dependencies

## 2.0.9

### Patch Changes

- Updated dependencies

## 2.0.8

### Patch Changes

- Updated dependencies

## 2.0.7

### Patch Changes

- Updated dependencies

## 2.0.6

### Patch Changes

- [#87069](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87069)
  [`3c2cb323593e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c2cb323593e) -
  remove feature flag in-danger-hover-merged-cells-fix
- Updated dependencies

## 2.0.5

### Patch Changes

- Updated dependencies

## 2.0.4

### Patch Changes

- Updated dependencies

## 2.0.3

### Patch Changes

- Updated dependencies

## 2.0.2

### Patch Changes

- [#86408](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86408)
  [`6bff86c31d81`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6bff86c31d81) -
  Clean up feature flag for increasing visibility of table scroll shadows
- Updated dependencies

## 2.0.1

### Patch Changes

- [#87191](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87191)
  [`f24bc58a479e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f24bc58a479e) -
  Exporting getAllAnnotations function to be used outside the package
- Updated dependencies

## 2.0.0

### Major Changes

- [#85470](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85470)
  [`32cb4d4ca34f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32cb4d4ca34f) -
  Update loom plugin to take in interface and remove SDK references

### Patch Changes

- Updated dependencies

## 1.9.13

### Patch Changes

- [#86222](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86222)
  [`38afb794d859`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38afb794d859) -
  Fix a table content paste issue when copy content from a table cell inside bodied extension
- Updated dependencies

## 1.9.12

### Patch Changes

- Updated dependencies

## 1.9.11

### Patch Changes

- Updated dependencies

## 1.9.10

### Patch Changes

- Updated dependencies

## 1.9.9

### Patch Changes

- Updated dependencies

## 1.9.8

### Patch Changes

- Updated dependencies

## 1.9.7

### Patch Changes

- Updated dependencies

## 1.9.6

### Patch Changes

- Updated dependencies

## 1.9.5

### Patch Changes

- Updated dependencies

## 1.9.4

### Patch Changes

- Updated dependencies

## 1.9.3

### Patch Changes

- [#83121](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83121)
  [`97ee7097d940`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/97ee7097d940) -
  Update feature flags
- Updated dependencies

## 1.9.2

### Patch Changes

- Updated dependencies

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#83612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83612)
  [`25b32cbfbb7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25b32cbfbb7e) -
  [ux] Added new clone row/column behaviour to tables drag N drop. When the user holds the alt
  modifier during the operation the row/column will be duplicated rather then moved.

### Patch Changes

- Updated dependencies

## 1.8.11

### Patch Changes

- Updated dependencies

## 1.8.10

### Patch Changes

- Updated dependencies

## 1.8.9

### Patch Changes

- Updated dependencies

## 1.8.8

### Patch Changes

- Updated dependencies

## 1.8.7

### Patch Changes

- Updated dependencies

## 1.8.6

### Patch Changes

- Updated dependencies

## 1.8.5

### Patch Changes

- Updated dependencies

## 1.8.4

### Patch Changes

- Updated dependencies

## 1.8.3

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 1.8.2

### Patch Changes

- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#78949](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78949)
  [`43b4f8b382eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/43b4f8b382eb) -
  [ED-22283] introduced ariaNotify like api for plugins to make screen reader announcements

### Patch Changes

- Updated dependencies

## 1.7.5

### Patch Changes

- [#82347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82347)
  [`1290405f274b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1290405f274b) -
  Adds FF for table to use new logic for move options state in drag handle menu when there are
  merged cells.
- Updated dependencies

## 1.7.4

### Patch Changes

- Updated dependencies

## 1.7.3

### Patch Changes

- Updated dependencies

## 1.7.2

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [#80131](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80131)
  [`336116d18762`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/336116d18762) -
  Expose a new method hideDecoration on selection marker which can be used to temporarily disable
  the selection marker behaviour.

### Patch Changes

- Updated dependencies

## 1.6.6

### Patch Changes

- Updated dependencies

## 1.6.5

### Patch Changes

- Updated dependencies

## 1.6.4

### Patch Changes

- Updated dependencies

## 1.6.3

### Patch Changes

- Updated dependencies

## 1.6.2

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#79555](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79555)
  [`7f38cd921e3d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f38cd921e3d) -
  ED-22229: Removed allowAutoSave option from ConfigPanel to default to true always

### Patch Changes

- Updated dependencies

## 1.5.22

### Patch Changes

- Updated dependencies

## 1.5.21

### Patch Changes

- [#80086](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80086)
  [`c30ac781b469`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c30ac781b469) -
  Add keyboard support Cmd-A to select whole table
- Updated dependencies

## 1.5.20

### Patch Changes

- Updated dependencies

## 1.5.19

### Patch Changes

- Updated dependencies

## 1.5.18

### Patch Changes

- Updated dependencies

## 1.5.17

### Patch Changes

- Updated dependencies

## 1.5.16

### Patch Changes

- [#72764](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72764)
  [`1a23abba80b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1a23abba80b0) -
  Minor performance improvements to reduce reflows and re-renders
- Updated dependencies

## 1.5.15

### Patch Changes

- Updated dependencies

## 1.5.14

### Patch Changes

- Updated dependencies

## 1.5.13

### Patch Changes

- Updated dependencies

## 1.5.12

### Patch Changes

- Updated dependencies

## 1.5.11

### Patch Changes

- Updated dependencies

## 1.5.10

### Patch Changes

- Updated dependencies

## 1.5.9

### Patch Changes

- Updated dependencies

## 1.5.8

### Patch Changes

- [#79592](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79592)
  [`0bd0803a1507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0bd0803a1507) -
  check window.location before using to fix error in ssr
- [#75947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75947)
  [`43549c3789b1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/43549c3789b1) -
  Migrate @atlaskit/editor-core to use declarative entry points
- Updated dependencies

## 1.5.7

### Patch Changes

- Updated dependencies

## 1.5.6

### Patch Changes

- [#78202](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78202)
  [`697401ab7d8d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/697401ab7d8d) -
  ED-22099: Fixed drag menu position when close to view port edge.
- Updated dependencies

## 1.5.5

### Patch Changes

- Updated dependencies

## 1.5.4

### Patch Changes

- Updated dependencies

## 1.5.3

### Patch Changes

- Updated dependencies

## 1.5.2

### Patch Changes

- [#78363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78363)
  [`3a8e207fbf7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a8e207fbf7c) -
  EDF-27 Cleaned up platform.editor.annotation.decouple-inline-comment-closed_flmox FF. This
  decouples selected annotation logic from logic to close the inline comment view by default. This
  fixed a bug where the inline comment view can be unexpectedly opened from doc changes (through
  remote editors or non-selection altering changes such as expanding / collapsing expand blocks)
- Updated dependencies

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#76136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76136)
  [`a70e3bdbac29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a70e3bdbac29) -
  [ux] Introduces the selection marker plugin. This is used to highlight the text in the editor as
  the editor itself is blurred. This helps provide a visual queue of the selection while working
  elsewhere in the UI.

### Patch Changes

- Updated dependencies

## 1.4.40

### Patch Changes

- [#78326](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78326)
  [`4adb95539d29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4adb95539d29) -
  Added logic to allow media single to access annotation state
- Updated dependencies

## 1.4.39

### Patch Changes

- Updated dependencies

## 1.4.38

### Patch Changes

- Updated dependencies

## 1.4.37

### Patch Changes

- Updated dependencies

## 1.4.36

### Patch Changes

- Updated dependencies

## 1.4.35

### Patch Changes

- [#77601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77601)
  [`ee98d2aa7c8a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee98d2aa7c8a) -
  [ED-22199] Update media card wrapper so that it applies comments styles according to comment
  status
- Updated dependencies

## 1.4.34

### Patch Changes

- Updated dependencies

## 1.4.33

### Patch Changes

- Updated dependencies

## 1.4.32

### Patch Changes

- Updated dependencies

## 1.4.31

### Patch Changes

- Updated dependencies

## 1.4.30

### Patch Changes

- [#76770](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76770)
  [`7eb1d4032d40`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7eb1d4032d40) -
  [ux] Select upladed image. In case there are mulitple image files being pasted or drag&dropped,
  select last image.
- Updated dependencies

## 1.4.29

### Patch Changes

- [#72037](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72037)
  [`e59f0b7a9115`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e59f0b7a9115) -
  [ux] add flexiable to make merged cells detection allow to detect edge merged cells
- Updated dependencies

## 1.4.28

### Patch Changes

- Updated dependencies

## 1.4.27

### Patch Changes

- [#77219](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77219)
  [`4a0a23cc5123`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a0a23cc5123) -
  Delete editor-plugin-tests

## 1.4.26

### Patch Changes

- Updated dependencies

## 1.4.25

### Patch Changes

- Updated dependencies

## 1.4.24

### Patch Changes

- Updated dependencies

## 1.4.23

### Patch Changes

- Updated dependencies

## 1.4.22

### Patch Changes

- Updated dependencies

## 1.4.21

### Patch Changes

- Updated dependencies

## 1.4.20

### Patch Changes

- Updated dependencies

## 1.4.19

### Patch Changes

- Updated dependencies

## 1.4.18

### Patch Changes

- Updated dependencies

## 1.4.17

### Patch Changes

- Updated dependencies

## 1.4.16

### Patch Changes

- Updated dependencies

## 1.4.15

### Patch Changes

- Updated dependencies

## 1.4.14

### Patch Changes

- Updated dependencies

## 1.4.13

### Patch Changes

- Updated dependencies

## 1.4.12

### Patch Changes

- Updated dependencies

## 1.4.11

### Patch Changes

- Updated dependencies

## 1.4.10

### Patch Changes

- [#73853](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73853)
  [`34a4ba976c08`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/34a4ba976c08) -
  Adds a FF for tables that ensures that insert button on the last column stays visible after click.
- [#70470](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70470)
  [`7d1629af0072`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7d1629af0072) -
  ED-21607 Fix issue with cutting nodes leading to panel deletion
- Updated dependencies

## 1.4.9

### Patch Changes

- Updated dependencies

## 1.4.8

### Patch Changes

- Updated dependencies

## 1.4.7

### Patch Changes

- Updated dependencies

## 1.4.6

### Patch Changes

- Updated dependencies

## 1.4.5

### Patch Changes

- Updated dependencies

## 1.4.4

### Patch Changes

- Updated dependencies

## 1.4.3

### Patch Changes

- [#73765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73765)
  [`0914ec0459bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0914ec0459bb) -
  Update plugin dependencies.
- [#70116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70116)
  [`31f1fa8d4ba3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31f1fa8d4ba3) -
  Removed Feature Flag for platform.editor.table.alternative-sticky-header-logic
- Updated dependencies

## 1.4.2

### Patch Changes

- [#73177](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73177)
  [`22452599ed8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22452599ed8f) -
  Move styling for certain packages to tokens.

## 1.4.1

### Patch Changes

- [#72122](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72122)
  [`c3186450404a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3186450404a) -
  Breaking change:

  ## WHAT?:

  Removing feature flags:
  - singleLayout
  - newInsertionBehaviour
  - interactiveExpand
  - findReplace
  - findReplaceMatchCase
  - extendFloatingToolbar

  ## WHY?:

  Because the flags and props are unused/by default active. Removing them will reduce our
  maintenance burden

  ## HOW to update your code:
  - If you were using the feature flag - the behaviour is now default and you can remove the flags
  - If you were not using the feature flag - the behaviour is now default.
  - If you have opted out of using the feature flag - we have been careful to ensure no-one has
    opted out of the behaviours. If you do have an issue please reach out to #help-editor.

- Updated dependencies

## 1.4.0

### Minor Changes

- [#72258](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72258)
  [`31cecb8f314b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31cecb8f314b) -
  ECA11Y-78: removed feature flag

### Patch Changes

- Updated dependencies

## 1.3.6

### Patch Changes

- [#70261](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70261)
  [`a92879d672c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a92879d672c6) -
  [ux] ED-21620: Corrected the selection functions for atom nodes that are triggered on pressing the
  right and left arrow keys.

## 1.3.5

### Patch Changes

- Updated dependencies

## 1.3.4

### Patch Changes

- [#69911](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69911)
  [`6a460aa972a2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a460aa972a2) -
  New export from editor plugin tables

## 1.3.3

### Patch Changes

- [#70371](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70371)
  [`0106d367dd4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0106d367dd4b) -
  Update dependencies.

## 1.3.2

### Patch Changes

- [#71056](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71056)
  [`eb723312de15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb723312de15) -
  Remove `platform.linking-platform.datasource-jira_issues` feature flag from editor.

## 1.3.1

### Patch Changes

- [#69228](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69228)
  [`8f5f90d297d2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f5f90d297d2) -
  Move 99-testing into editor-test-helpers

## 1.3.0

### Minor Changes

- [#70702](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70702)
  [`de0d7031a536`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de0d7031a536) -
  remove drag and drop nodesize limit

### Patch Changes

- Updated dependencies

## 1.2.1

### Patch Changes

- [#70465](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70465)
  [`d9fff4535f37`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9fff4535f37) -
  Update update-editor-plugins script

## 1.2.0

### Minor Changes

- [#68640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68640)
  [`6a3ea210641a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a3ea210641a) -
  Create new context identifier plugin which contains the provider.

### Patch Changes

- [#70054](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70054)
  [`2ffd3ea71605`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2ffd3ea71605) -
  Updating editor-plugin deps
- Updated dependencies

## 1.1.0

### Minor Changes

- [#69000](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69000)
  [`792d51f0651e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/792d51f0651e) -
  Removing editor-plugin-\* deps from editor-core, using editor-plugins facade package instead

### Patch Changes

- [#69226](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69226)
  [`eb9cd91f1bdb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb9cd91f1bdb) -
  ED-21807: Replace Dnd LD feature flag with Statsig experiment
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
