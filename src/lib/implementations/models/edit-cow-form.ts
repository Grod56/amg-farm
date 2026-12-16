import {
	EditCowFormModelInteraction,
	EditCowFormModelView,
} from "@/lib/components/form/edit-cow/edit-cow-form/edit-cow-form-model";
import { Location } from "@/lib/types/miscellaneous";
import { CattleRepositoryModel } from "@/lib/types/models/cattle-repository";
import { CowModel } from "@/lib/types/models/cow";
import { ViewInteractionInterface } from "@mvc-react/stateful";

export type EditCowFormTools = {
	cattleRepository: CattleRepositoryModel;
	successCallback?: (updatedCow: CowModel) => void | Promise<void>;
	failureCallback?: (error: unknown) => void | Promise<void>;
	pendingCallback?: () => void | Promise<void>;
	addLocationSuccessCallback?: (location: Location) => void;
	addLocationFailureCallback?: (error: unknown) => void;
};

export function editCowFormVIInterface({
	cattleRepository,
	successCallback,
	failureCallback,
	pendingCallback,
	addLocationSuccessCallback,
	addLocationFailureCallback,
}: EditCowFormTools): ViewInteractionInterface<
	EditCowFormModelView,
	EditCowFormModelInteraction
> {
	return {
		produceModelView: async (interaction, currentModelView) => {
			switch (interaction.type) {
				case "UPDATE_FORM":
					if (!currentModelView)
						throw new Error("Form model view is uninitialized");
					return {
						...currentModelView,
						fields: interaction.input.updatedFormFields,
					};
				case "ADD_LOCATION": {
					if (!currentModelView)
						throw new Error("Form model view is uninitialized");
					const { promise, resolve, reject } =
						Promise.withResolvers<Location>();
					await cattleRepository.interact({
						type: "ADD_LOCATION",
						input: {
							newLocation: interaction.input.newLocation,
							successCallback(location) {
								addLocationSuccessCallback?.(location);
								resolve(location);
							},
							failureCallback(error) {
								addLocationFailureCallback?.(error);
								reject(error);
							},
						},
					});
					return {
						...currentModelView,
						locations: [
							...currentModelView.locations,
							await promise,
						],
						fields: {
							...currentModelView.fields,
							location: await promise,
						},
					};
				}
				case "SUBMIT": {
					if (!currentModelView)
						throw new Error("Form model view is uninitialized");
					const {
						updatedCow,
						failureCallback: formFailureCallback,
						pendingCallback: formPendingCallback,
						successCallback: formSuccessCallback,
					} = interaction.input;

					await formPendingCallback?.();
					await pendingCallback?.();
					await cattleRepository.interact({
						type: "EDIT_COW",
						input: {
							updatedCow: updatedCow,
							async successCallback() {
								await formSuccessCallback?.();
								await successCallback?.(updatedCow);
							},
							async failureCallback(error) {
								await formFailureCallback?.(error);
								await failureCallback?.(error);
							},
						},
					});
					return currentModelView;
				}
			}
		},
	};
}
