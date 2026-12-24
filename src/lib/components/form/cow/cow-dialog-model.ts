import { CowFormTools } from "@/lib/implementations/models/cow-form";
import { Location } from "@/lib/types/miscellaneous";
import { CowModel, CowType } from "@/lib/types/models/cow";
import {
	InitializedModel,
	InputModelInteraction,
	InteractiveModel,
	ModelInteraction,
} from "@mvc-react/mvc";

export type CowDialogModelView = {
	shown: boolean;
	cowToBeEdited?: CowModel;
	locations: Location[];
	cowTypes: { type: CowType }[];
	formTools: CowFormTools;
};

export type CowDialogModelInteraction =
	| ModelInteraction<"CLOSE">
	| InputModelInteraction<
			"OPEN",
			{
				cowToBeEdited?: CowModel;
				locations: Location[];
				cowTypes: { type: CowType }[];
			}
	  >;
export type CowDialogModel = InitializedModel<
	InteractiveModel<CowDialogModelView, CowDialogModelInteraction>
>;
