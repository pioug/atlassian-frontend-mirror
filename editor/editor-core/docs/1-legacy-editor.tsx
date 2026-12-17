import React from 'react';

import { AtlassianInternalWarning, code, Example, md, Props } from '@atlaskit/docs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _default_1: any = md`
${(<AtlassianInternalWarning />)}

  ### Note:

  Don't forget to add these polyfills to your product build if you're using emoji or mentions in the editor and you want to target older browsers:

  * Promise ([polyfill](https://www.npmjs.com/package/es6-promise), [browser support](http://caniuse.com/#feat=promises))
  * Fetch API ([polyfill](https://www.npmjs.com/package/whatwg-fetch), [browser support](http://caniuse.com/#feat=fetch))
  * Element.closest ([polyfill](https://www.npmjs.com/package/element-closest), [browser support](http://caniuse.com/#feat=element-closest))

  # Installing the editor package

  The dependencies of editor is a complex beast and can confuse some package managers (\`npm\` does not seem to result in duplicates, but \`yarn\` does).

  We have encountered many strange bugs that were caused by duplicated packages in a product codebase. It is highly recommend to deduplicate packages to work around the yarn bug.

  Be sure to dedupe your packages after adding or upgrading \`@atlaskit/editor-core\` in your package.json file. Our recommendation is to use [yarn-deduplicate](https://www.npmjs.com/package/yarn-deduplicate).

  # Starting to use the editor

  The legacy \`Editor\` component is deprecated. The samples on this page use its replacement, \`ComposableEditor\` from \`@atlaskit/editor-core/composable-editor\`, which gets its features from a preset of plugins. The props table at the end of this page still lists the props of the legacy \`Editor\`.

  ## Simplest Editor

  The simplest editor in the world is just:

${code`
  import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
  import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
  import { usePreset } from '@atlaskit/editor-core/use-preset';

  const createPreset = () => createDefaultPreset({ featureFlags: {}, paste: {} });

  const CommentEditor = () => {
    const { preset } = usePreset(createPreset);

    return <ComposableEditor appearance="comment" preset={preset} />;
  };
`}

  This will render the comment editor with the plugins of the default preset, which include text formatting (bold / italics / underline / superscript/subscript), links and code blocks.

  You can enable more functionality in the editor by adding plugins to the preset.

  ## Editor with mentions

  To add mention capabilities to the editor, you will need to add the mentions plugin to the preset and pass in a "Mention Provider". At a high level, the provider is simply an object that will allow us to interface whatever mention source you want to use with the editor. This looks like:

${code`
  import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
  import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
  import { usePreset } from '@atlaskit/editor-core/use-preset';
  import { mentionsPlugin } from '@atlaskit/editor-plugins/mentions';
  import mentionProvider from './mentionProvider';

  const createPreset = () =>
    createDefaultPreset({ featureFlags: {}, paste: {} }).add(mentionsPlugin);

  const provider = mentionProvider.get();

  const CommentEditorWithMentions = () => {
    const { preset } = usePreset(createPreset);

    return (
      <ComposableEditor
        appearance="comment"
        preset={preset}
        mentionProvider={provider}
      />
    );
  };
`}

  ## Collapsed Editor

  Sometimes we don't want to show the whole editor at the start and instead show a collapsed state for a user to click on to start typing. This looks like:

${code`
  import { useState } from 'react';
  import { CollapsedEditor } from '@atlaskit/editor-core/CollapsedEditor';
  import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
  import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
  import { usePreset } from '@atlaskit/editor-core/use-preset';

  const onSave = () => {
    /* do something */
  };

  const createPreset = () =>
    createDefaultPreset({ featureFlags: {}, paste: {}, submitEditor: onSave });

  const CollapsibleEditor = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const { preset } = usePreset(createPreset);

    return (
      <CollapsedEditor
        placeholder="What would you like to say?"
        isExpanded={isExpanded}
        onFocus={() => setIsExpanded(true)}
        assistiveLabel="What would you like to say?"
      >
        <ComposableEditor
          appearance="comment"
          preset={preset}
          onSave={onSave}
          onCancel={() => setIsExpanded(false)}
        />
      </CollapsedEditor>
    );
  };
`}

  ## What is EditorContext?!?!

  EditorContext allows you, in conjunction with WithEditorActions, to manipulate the editor from anywhere inside the EditorContext. In the example below, notice that no reference is kept to the editor instance.

  ## New assistiveLabel prop(optional)

  assistiveLabel prop allosws you to set an aria-label for ChromeCollapsed to improve a11y

${code`
  import { EditorContext, WithEditorActions } from '@atlaskit/editor-core';
  import { CollapsibleEditor } from 'previous-example';

  <EditorContext>
    <div>
      <CollapsibleEditor />
      <WithEditorActions
        render={actions => (
          <ButtonGroup>
            <Button onClick={() => actions.clear()}>Clear Editor</Button>
            <Button onClick={() => actions.focus()}>Focus Editor</Button>
          </ButtonGroup>
        )}
      />
    </div>
  </EditorContext>;
`}

  ## How can I set the content of the editor?

  There's two ways at the moment. It depends on whether the editor is mounted yet or not.

  ### If the editor is not mounted

  You can just pass through the value you want to set the editor to, as the \`defaultValue\` prop

  ### If the Editor is Mounted

  You can use \`WithEditorActions\` and \`actions.replaceDocument(documentValueHere)\` together

  ## Using a non-'Atlassian Document Format' storage format

  Using a custom storage format is fairly straightforward - you simply have to import the relevant transformer and pass it through to the editor. That's all!

${code`
  import { BitbucketTransformer } from '@atlaskit/editor-bitbucket-transformer';
  import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
  import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
  import { usePreset } from '@atlaskit/editor-core/use-preset';

  const createPreset = () => createDefaultPreset({ featureFlags: {}, paste: {} });

  const MarkdownEditor = () => {
    const { preset } = usePreset(createPreset);

    return (
      <ComposableEditor
        appearance="comment"
        preset={preset}
        contentTransformerProvider={schema => new BitbucketTransformer(schema)}
      />
    );
  };
`}

  ## Example saving content

  The \`onSave\` prop is called when the Save button is clicked, and the \`submitEditor\` option of the default preset is called on Mod-Enter. To read the content you are saving, request the document from the \`editorApi\` returned by \`usePreset\`. The preset is created before \`editorApi\` exists, so this example reaches the save callback through a ref:

${code`
  import { useCallback, useEffect, useRef } from 'react';
  import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
  import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
  import { usePreset } from '@atlaskit/editor-core/use-preset';

  const SaveExample = () => {
    const save = useRef(() => {});
    const { preset, editorApi } = usePreset(() =>
      createDefaultPreset({ featureFlags: {}, paste: {}, submitEditor: () => save.current() }),
    );

    const onSave = useCallback(() => {
      editorApi?.core.actions.requestDocument(
        value => {
          if (value != null) {
            dispatch({ type: 'SAVE_COMMENT', payload: value });
          }
        },
        { alwaysFire: true },
      );
    }, [editorApi]);

    useEffect(() => {
      save.current = onSave;
    }, [onSave]);

    return <ComposableEditor appearance="comment" preset={preset} onSave={onSave} />;
  };
`}

  \`requestDocument\` returns ADF by default and does not use \`contentTransformerProvider\`. To get another format, pass it a transformer as shown under "Transforming the value" in the [introduction](/packages/editor/editor-core).

  We’d love to hear your feedback.

  ## Theming and dark mode support
  To render certain ADF content correctly in different color themes, such as light and dark mode, this package utilise
  the \`@atlaskit/editor-palette\` package, which converts colors stored in ADF to Atlassian Design Tokens.
  Learn more about this utility in the [Editor Palette docs](/packages/editor/editor-palette).

  Full light and dark mode support for the Editor is a work in progress. Currently, the following experiences do not yet support theming:
  - Custom table backgrounds

  ## Tab indexing / focus
  If you are displaying a title you may need to listen for a tab event to
  explicitly enable and focus the editor.

  Shift + Tab will move from the title bar to the toolbar preserving tab order.

  See the Full Page Example code for a complete implementation.

  For example:

${code`
  <WithEditorActions

    render={actions => (
      <TitleInput
        placeholder="Give this page a title..."
        onKeyDown={(e: KeyboardEvent) =>
          this.onKeyPressed(e, actions)
        }
      />
    )}
  />
`}

${code`
  private onKeyPressed = (e: KeyboardEvent, actions: EditorActions) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      actions.focus();
      return false;
    }
  };
`}

${(
	<Example
		packageName="@atlaskit/editor-core"
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		Component={require('../examples/1-basic-composable-editor').default}
		title="Basic"
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		source={require('!!raw-loader!../examples/1-basic-composable-editor')}
	/>
)}

  ${(
		<Props
			shouldCollapseProps
			heading="Props"
			// Ignored via go/ees005
			// eslint-disable-next-line import/no-commonjs
			props={require('!!extract-react-types-loader!../src/editor')}
		/>
	)}
`;
export default _default_1;
