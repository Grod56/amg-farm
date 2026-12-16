import {
	AddCowFormModelInteraction,
	AddCowFormModelView,
} from "@/lib/components/form/add-cow/add-cow-form/add-cow-form-model";
import { Location } from "@/lib/types/miscellaneous";
import { CattleRepositoryModel } from "@/lib/types/models/cattle-repository";
import { CowModelView } from "@/lib/types/models/cow";
import { ViewInteractionInterface } from "@mvc-react/stateful";

export type AddCowFormTools = {
	cattleRepository: CattleRepositoryModel;
	successCallback?: (cow: Omit<CowModelView, "id">) => void;
	failureCallback?: (error: unknown) => void;
	pendingCallback?: () => void;
	addLocationSuccessCallback?: (location: Location) => void;
	addLocationFailureCallback?: (error: unknown) => void;
};

export function addCowFormVIInterface({
	cattleRepository,
	pendingCallback,
	successCallback,
	failureCallback,
	addLocationFailureCallback,
	addLocationSuccessCallback,
}: AddCowFormTools): ViewInteractionInterface<
	AddCowFormModelView,
	AddCowFormModelInteraction
> {
	return {
		produceModelView: async (interaction, currentModelView) => {
			switch (interaction.type) {
				case "UPDATE_FORM": {
					if (!currentModelView)
						throw new Error("Form model view is uninitialized");
					return {
						...currentModelView,
						fields: interaction.input.updatedFormFields,
					};
				}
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
						cowToBeAdded,
						failureCallback: formFailureCallback,
						pendingCallback: formPendingCallback,
						successCallback: formSuccessCallback,
					} = interaction.input;

					await formPendingCallback?.();
					pendingCallback?.();
					await cattleRepository.interact({
						type: "ADD_COW",
						input: {
							cowToBeAdded: cowToBeAdded,
							async successCallback() {
								await formSuccessCallback?.();
								successCallback?.(cowToBeAdded);
							},
							async failureCallback(error) {
								await formFailureCallback?.(error);
								failureCallback?.(error);
							},
						},
					});
					return currentModelView;
				}
			}
		},
	};
}
