import {
	EditCowFormModelInteraction,
	EditCowFormModelView,
} from "@/lib/components/form/edit-cow/edit-cow-form/edit-cow-form-model";
import { Location } from "@/lib/types/miscellaneous";
import { CattleRepositoryModel } from "@/lib/types/models/cattle-repository";
import { CowModel } from "@/lib/types/models/cow";
import { newReadonlyModel } from "@mvc-react/mvc";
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
								interaction.input.successCallback?.(location);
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
						id,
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
							id,
							updatedCow,
							async successCallback() {
								await formSuccessCallback?.();
								await successCallback?.(
									newReadonlyModel({
										...updatedCow,
										id,
										tag: updatedCow.tag ?? "",
										dob: new Date(updatedCow.dob),
									}),
								);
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
