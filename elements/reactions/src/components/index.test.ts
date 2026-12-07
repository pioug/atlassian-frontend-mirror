import { Reaction, ReactionPicker, Reactions, ReactionsDialog, UfoErrorBoundary } from './index';
import { Reaction as DirectReaction } from './Reaction';
import { ReactionPicker as DirectReactionPicker } from './ReactionPicker';
import { Reactions as DirectReactions } from './Reactions';
import { ReactionsDialog as DirectReactionsDialog } from './ReactionsDialog';
import { UfoErrorBoundary as DirectUfoErrorBoundary } from './UfoErrorBoundary';

it('re-exports the same components exposed by their defining modules', () => {
	expect(Reaction).toBe(DirectReaction);
	expect(ReactionPicker).toBe(DirectReactionPicker);
	expect(Reactions).toBe(DirectReactions);
	expect(ReactionsDialog).toBe(DirectReactionsDialog);
	expect(UfoErrorBoundary).toBe(DirectUfoErrorBoundary);
});
