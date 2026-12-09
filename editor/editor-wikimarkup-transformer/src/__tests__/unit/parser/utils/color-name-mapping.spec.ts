import mapping from '../../../../parser/utils/color-name-mapping';

it('supplies the RGB channels for named Jira panel colors', () => {
	expect(mapping.crimson).toEqual({ r: 220, g: 20, b: 60 });
	expect(mapping.lightpink).toEqual({ r: 255, g: 182, b: 193 });
});
