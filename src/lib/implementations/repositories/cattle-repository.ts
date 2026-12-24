import {
	CattleRepositoryModelInteraction,
	CattleRepositoryModelView,
} from "@/lib/types/models/cattle-repository";
import { RepositoryInteractionType } from "@/lib/utilities/repositories/repository-model";
import { ViewInteractionInterface } from "@mvc-react/stateful";
import {
	addCow,
	addLocation,
	editCow,
	getCattleRepositorySnapshot,
	removeCow,
} from "../../server-actions/cattle-repository";

export const cattleRepositoryViewInteractionInterface: ViewInteractionInterface<
	CattleRepositoryModelView,
	CattleRepositoryModelInteraction
> = {
	async produceModelView(interaction, currentModelView) {
		switch (interaction.type) {
			case RepositoryInteractionType.RETRIEVE: {
				return await getCattleRepositorySnapshot();
			}
			case "ADD_COW": {
				const { cowToBeAdded, successCallback, failureCallback } =
					interaction.input;
				await addCow(cowToBeAdded)
					.then(successCallback)
					.catch(error => {
						failureCallback(error);
						return Promise.reject(error);
					});
				return await this.produceModelView(
					{
						type: RepositoryInteractionType.RETRIEVE,
					},
					currentModelView,
				);
			}
			case "REMOVE_COW": {
				const { cowToBeRemoved, successCallback, failureCallback } =
					interaction.input;
				await removeCow(cowToBeRemoved)
					.then(successCallback)
					.catch(error => {
						failureCallback(error);
						return Promise.reject(error);
					});
				return await this.produceModelView(
					{
						type: RepositoryInteractionType.RETRIEVE,
					},
					currentModelView,
				);
			}
			case "EDIT_COW": {
				const { id, updatedCow, successCallback, failureCallback } =
					interaction.input;
				await editCow(id, updatedCow)
					.then(successCallback)
					.catch(error => {
						failureCallback(error);
						return Promise.reject(error);
					});
				return await this.produceModelView(
					{
						type: RepositoryInteractionType.RETRIEVE,
					},
					currentModelView,
				);
			}
			case "ADD_LOCATION": {
				const { newLocation, successCallback, failureCallback } =
					interaction.input;
				try {
					const [result] = await addLocation(newLocation);
					successCallback({ id: result.id, name: result.name });
					return await this.produceModelView(
						{
							type: RepositoryInteractionType.RETRIEVE,
						},
						currentModelView,
					);
				} catch (error) {
					failureCallback(error);
					throw error;
				}
			}
		}
	},
};
