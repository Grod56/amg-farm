import { Location } from "@/lib/types/miscellaneous";
import { InputModelInteraction } from "@mvc-react/mvc";
import {
	RepositoryModel,
	RepositoryModelInteraction,
} from "../../utilities/repositories/repository-model";
import { CowModel, CowModelView, CowType } from "./cow";
import { NewCow, NewLocation } from "@/lib/validation/cow";

export type CattleRepositoryModelView = {
	cattle: CowModel[];
	activeLocations: Location[];
	allLocations: Location[];
	cowTypes: { type: CowType }[];
};

export type CattleRepositoryModelInteraction =
	| RepositoryModelInteraction
	| InputModelInteraction<
			"ADD_COW",
			{
				cowToBeAdded: Omit<CowModelView, "id">;
				successCallback: () => void;
				failureCallback: (error: unknown) => void;
			}
	  >
	| InputModelInteraction<
			"EDIT_COW",
			{
				id: CowModelView["id"];
				updatedCow: NewCow;
				successCallback: () => void;
				failureCallback: (error: unknown) => void;
			}
	  >
	| InputModelInteraction<
			"REMOVE_COW",
			{
				cowToBeRemoved: CowModel;
				successCallback: () => void;
				failureCallback: (error: unknown) => void;
			}
	  >
	| InputModelInteraction<
			"ADD_LOCATION",
			{
				newLocation: NewLocation;
				successCallback: (location: Location) => void;
				failureCallback: (error: unknown) => void;
			}
	  >;

export type CattleRepositoryModel = RepositoryModel<
	CattleRepositoryModelView,
	CattleRepositoryModelInteraction
>;
