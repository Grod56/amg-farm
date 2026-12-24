import { ViewInteractionInterface } from "@mvc-react/stateful";
import { CowFormTools } from "./cow-form";
import { CowDialogModelInteraction, CowDialogModelView } from "@/lib/components/form/cow/cow-dialog-model";

export function cowDialogVIInterface(
	formTools: CowFormTools,
): ViewInteractionInterface<CowDialogModelView, CowDialogModelInteraction> {
	return {
		produceModelView: async (interaction, currentModelView) => {
			switch (interaction.type) {
				case "OPEN": {
					const { cowToBeEdited, locations, cowTypes } =
						interaction.input;
					return {
						cowToBeEdited,
						cowTypes,
						locations,
						formTools,
						shown: true,
					};
				}
				case "CLOSE": {
					if (!currentModelView) {
						throw new Error("Model view is uninitialized");
					}
					return { ...currentModelView, shown: false };
				}
			}
		},
	};
}
