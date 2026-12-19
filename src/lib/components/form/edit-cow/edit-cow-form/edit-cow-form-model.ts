import { Location } from "@/lib/types/miscellaneous";
import { CowModel, CowModelView, CowType } from "@/lib/types/models/cow";
import { NewCow, NewLocation } from "@/lib/validation/cow";
import {
	InitializedModel,
	InputModelInteraction,
	InteractiveModel,
} from "@mvc-react/mvc";

export type EditCowFormFields = {
	name: string;
	dob: Date;
	type: string;
	tag: string;
	location: Location;
};

export type EditCowFormModelView = {
	fields: EditCowFormFields;
	cowToBeEdited: CowModel;
	locations: Location[];
	cowTypes: { type: CowType }[];
};

export type EditCowFormModelInteraction =
	| InputModelInteraction<
			"ADD_LOCATION",
			{
				newLocation: NewLocation;
				successCallback?: (location: Location) => void;
			}
	  >
	| InputModelInteraction<
			"SUBMIT",
			{
				id: CowModelView["id"];
				updatedCow: NewCow;
				pendingCallback?: () => void | Promise<void>;
				successCallback?: () => void | Promise<void>;
				failureCallback?: (error: unknown) => void | Promise<void>;
			}
	  >;

export type EditCowFormModel = InitializedModel<
	InteractiveModel<EditCowFormModelView, EditCowFormModelInteraction>
>;
