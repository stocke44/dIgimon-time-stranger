import { Suspense } from 'react';
import Header from "./global/header";

export default function Layout({}){
    	return (
		<>
				<Suspense fallback={`Loading...`}>
					<Header/>
				</Suspense>

		</>
	);
}