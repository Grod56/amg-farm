import { Location } from "@/lib/types/miscellaneous";
import { CowModel, CowModelView, CowType } from "@/lib/types/models/cow";
import { NewCow, NewLocation } from "@/lib/validation/cow";
import {
	InitializedModel,
	InputModelInteraction,
	InteractiveModel,
} from "@mvc-react/mvc";

export type CowFormModelView = {
	cowToBeEdited?: CowModel;
	locations: Location[];
	cowTypes: { type: CowType }[];
};

export type CowFormModelInteraction =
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
				id?: CowModelView["id"];
				cow: NewCow;
				pendingCallback?: () => void;
				successCallback?: () => void;
				failureCallback?: (error: unknown) => void;
			}
	  >;

export type CowFormModel = InitializedModel<
	InteractiveModel<CowFormModelView, CowFormModelInteraction>
>;
