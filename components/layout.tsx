import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { Suspense, useState, useEffect, useRef } from 'react';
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