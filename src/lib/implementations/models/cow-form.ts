import {
	CowFormModelInteraction,
	CowFormModelView,
} from "@/lib/components/form/cow/cow-form/cow-form-model";
import { Location } from "@/lib/types/miscellaneous";
import { CattleRepositoryModel } from "@/lib/types/models/cattle-repository";
import { NewCow } from "@/lib/validation/cow";
import { ViewInteractionInterface } from "@mvc-react/stateful";

export type CowFormTools = {
	cattleRepository: CattleRepositoryModel;
	successCallback?: (cow: NewCow) => void;
	failureCallback?: (error: unknown) => void;
	pendingCallback?: () => void;
	addLocationSuccessCallback?: (location: Location) => void;
	addLocationFailureCallback?: (error: unknown) => void;
};

export function cowFormVIInterface({
	cattleRepository,
	successCallback,
	failureCallback,
	pendingCallback,
	addLocationSuccessCallback,
	addLocationFailureCallback,
}: CowFormTools): ViewInteractionInterface<
	CowFormModelView,
	CowFormModelInteraction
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
					};
				}
				case "SUBMIT": {
					if (!currentModelView)
						throw new Error("Form model view is uninitialized");
					const {
						id,
						cow,
						failureCallback: formFailureCallback,
						pendingCallback: formPendingCallback,
						successCallback: formSuccessCallback,
					} = interaction.input;

					formPendingCallback?.();
					pendingCallback?.();
					await cattleRepository.interact(
						id
							? {
									type: "EDIT_COW",
									input: {
										id,
										updatedCow: cow,
										async successCallback() {
											formSuccessCallback?.();
											successCallback?.(cow);
										},
										async failureCallback(error) {
											formFailureCallback?.(error);
											failureCallback?.(error);
										},
									},
								}
							: {
									type: "ADD_COW",
									input: {
										cowToBeAdded: cow,
										async successCallback() {
											formSuccessCallback?.();
											successCallback?.(cow);
										},
										async failureCallback(error) {
											formFailureCallback?.(error);
											failureCallback?.(error);
										},
									},
								},
					);
					return currentModelView;
				}
			}
		},
	};
}
