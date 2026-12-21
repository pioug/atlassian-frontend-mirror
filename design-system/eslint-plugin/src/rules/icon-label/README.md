Icon labels are used to describe what the icon is so the visually impaired can be described what the
UI element is. There are cases where icons should have labels as well as cases where they shouldn't
be labelled.

## Examples

This rule will find violations for when an icon label is or isn't needed when composed with other
Design System components. These examples use legacy icon glyphs in projects that still have them
installed.

### Incorrect

```tsx
import Button from '@atlaskit/button/button';
import DashboardIcon from '@atlaskit/icon/glyph/dashboard';
import ButtonItem from '@atlaskit/menu/button-item';

<DashboardIcon />;
^^^^^^^^^^^^^^^ missing `label` prop

<Button iconBefore={<DashboardIcon label="" />} />;
                                   ^^^^^ label should have contents

<ButtonItem iconBefore={<DashboardIcon label="Dashboard" />}>
                                             ^^^^^^^^^^^ duplicate label
  My dashboard
</ButtonItem>;
```

### Correct

```tsx
import Button from '@atlaskit/button/button';
import DashboardIcon from '@atlaskit/icon/glyph/dashboard';
import ButtonItem from '@atlaskit/menu/button-item';

<DashboardIcon label="Dashboard" />;

<Button iconBefore={<DashboardIcon label="Dashboard" />} />;

<ButtonItem iconBefore={<DashboardIcon label="" />}>My dashboard</ButtonItem>;
```
