import {
	AddLocationDialogModel,
	AddLocationDialogModelInteraction,
	AddLocationDialogModelView,
} from "@/lib/types/models/add-location-dialog";
import { NewLocation } from "@/lib/validation/cow";
import {
	useNewStatefulInteractiveModel,
	ViewInteractionInterface,
} from "@mvc-react/stateful";

export function addLocationDialogVIInterface(
	addLocationCallback: (newLocation: NewLocation) => Promise<void>,
) {
	return {
		async produceModelView(interaction, currentModelView) {
			switch (interaction.type) {
				case "OPEN": {
					return {
						...(currentModelView ? currentModelView : {}),
						isOpen: true,
					};
				}
				case "CLOSE": {
					if (!currentModelView)
						throw new Error("Model not initialized");
					return { ...currentModelView, isOpen: false };
				}
				case "ADD_LOCATION": {
					if (!currentModelView)
						throw new Error("Model not initialized");
					await addLocationCallback(interaction.input.form);
					// const [result] = await addLocation(interaction.input.form)
					// successCallback?.({id: result.id, name: result.name})
					return { ...currentModelView, isOpen: false };
				}
			}
		},
	} satisfies ViewInteractionInterface<
		AddLocationDialogModelView,
		AddLocationDialogModelInteraction
	>;
}

export function useAddLocationDialog(
	addLocationCallback: (newLocation: NewLocation) => Promise<void>,
) {
	return useNewStatefulInteractiveModel(
		addLocationDialogVIInterface(addLocationCallback),
	) satisfies AddLocationDialogModel;
}
